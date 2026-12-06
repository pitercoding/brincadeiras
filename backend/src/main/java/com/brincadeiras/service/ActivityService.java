package com.brincadeiras.service;

import com.brincadeiras.client.OpenAiClient;
import com.brincadeiras.dto.ActivityRequest;
import com.brincadeiras.dto.GenerateActivityRequest;
import com.brincadeiras.model.Activity;
import com.brincadeiras.repository.ActivityRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Slf4j
@Service
@RequiredArgsConstructor
public class ActivityService {

    private static final String DEFAULT_MATERIAL = "Common household items";

    private final ActivityRepository activityRepository;
    private final OpenAiClient openAiClient;

    // ========================= CRUD ========================= //
    public Activity createActivity(ActivityRequest request) {
        log.info("Saving new activity: {}", request.getTitle());
        Activity activity = new Activity(
                request.getTitle(),
                request.getDescription(),
                request.getMaterials(),
                request.getAgeRange(),
                Activity.TYPE_MANUAL
        );
        Activity saved = activityRepository.save(activity);
        log.info("Activity saved. ID: {}", saved.getId());
        return saved;
    }

    public List<Activity> getAllActivities() {
        log.info("Fetching all activities");
        return activityRepository.findAll();
    }

    public Activity getActivityById(String id) {
        log.info("Fetching activity with id: {}", id);
        return activityRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn("Activity with id {} not found", id);
                    return new NoSuchElementException("Activity not found");
                });
    }

    public void deleteActivity(String id) {
        log.info("Deleting activity with id: {}", id);
        if (!activityRepository.existsById(id)) {
            log.warn("Activity with id {} not found", id);
            throw new NoSuchElementException("Activity not found");
        }
        activityRepository.deleteById(id);
        log.info("Activity deleted.");
    }

    public Activity updateActivity(String id, ActivityRequest request) {
        log.info("Updating activity with id: {}", id);
        Activity existing = getActivityById(id);

        existing.setTitle(request.getTitle());
        existing.setDescription(request.getDescription());
        existing.setMaterials(request.getMaterials());
        existing.setAgeRange(request.getAgeRange());

        return activityRepository.save(existing);
    }

    // ========================= AI GENERATION ========================= //
    public Activity generateActivityWithAI(GenerateActivityRequest request) {
        log.info("Generating activity with AI");

        // The prompt asks for a fixed layout so the answer is easy to parse
        String prompt = String.format(
                "You are an expert in children's activities. Create a single fun, simple and safe play activity for children aged %s years. %s\n" +
                        "The answer MUST strictly follow this format:\n" +
                        "TITLE: [Activity title]\n" +
                        "MATERIALS: [Comma-separated list of materials]\n" +
                        "DESCRIPTION: [Detailed instructions]",
                request.getAgeRange(),
                (request.getUserDescription() != null && !request.getUserDescription().isBlank())
                        ? "Constraint: " + request.getUserDescription().trim() + "."
                        : "Use common materials found at home."
        );

        String generatedText = openAiClient.generate(prompt);
        log.debug("AI generated text:\n{}", generatedText);

        Activity activity = parseActivity(generatedText);

        // Generated activities are not persisted, so the id is only a temporary one
        activity.setId(UUID.randomUUID().toString());
        activity.setAgeRange(request.getAgeRange());
        activity.setType(Activity.TYPE_AI);

        if (activity.getMaterials() == null || activity.getMaterials().isEmpty()) {
            activity.setMaterials(List.of(DEFAULT_MATERIAL));
        }

        log.info("Activity generated: {}", activity.getTitle());
        return activity;
    }

    /** Extracts title, materials and description from the AI text using a regex. */
    private Activity parseActivity(String text) {
        Activity activity = new Activity();

        Pattern pattern = Pattern.compile(
                "TITLE:\\s*(.*?)\\s*MATERIALS:\\s*(.*?)\\s*DESCRIPTION:\\s*(.*)",
                Pattern.DOTALL | Pattern.CASE_INSENSITIVE
        );
        Matcher matcher = pattern.matcher(text);

        if (matcher.find()) {
            String title = matcher.group(1).trim();
            String materialsText = matcher.group(2).trim();
            String description = matcher.group(3).trim();

            activity.setTitle(title);
            activity.setDescription(description);

            List<String> materials = new ArrayList<>();
            if (!materialsText.isEmpty()) {
                String cleaned = materialsText.replaceAll("[.;]$", "");
                materials = Arrays.asList(cleaned.split("\\s*,\\s*"));
            }
            activity.setMaterials(materials);
        } else {
            // Fallback: the whole text is the description and the first line is the title
            String[] lines = text.split("\\r?\\n");
            activity.setTitle(lines.length > 0 ? lines[0].trim() : "Generated Activity");
            activity.setDescription(text);
            activity.setMaterials(List.of(DEFAULT_MATERIAL));
            log.warn("Could not parse the AI answer with the regex. Using fallback.");
        }

        return activity;
    }
}
