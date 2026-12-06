package com.brincadeiras.controller;

import com.brincadeiras.config.RateLimiter;
import com.brincadeiras.dto.ActivityRequest;
import com.brincadeiras.dto.GenerateActivityRequest;
import com.brincadeiras.exception.TooManyRequestsException;
import com.brincadeiras.model.Activity;
import com.brincadeiras.service.ActivityService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@Slf4j
@RestController
@RequestMapping("/activities")
@RequiredArgsConstructor
public class ActivityController {

    private final ActivityService activityService;
    private final RateLimiter aiRateLimiter;

    // ========== CREATE (MANUAL) ==========
    @PostMapping
    public ResponseEntity<Activity> createActivity(@RequestBody @Valid ActivityRequest request) {
        Activity created = activityService.createActivity(request);
        return ResponseEntity.status(201).body(created);
    }

    // ========== CREATE (FROM AN AI-GENERATED ACTIVITY) ==========
    @PostMapping("/ai")
    public ResponseEntity<Activity> createAiActivity(@RequestBody @Valid ActivityRequest request) {
        Activity created = activityService.createAiActivity(request);
        return ResponseEntity.status(201).body(created);
    }

    // ========== LIST ALL ==========
    @GetMapping
    public List<Activity> getAllActivities() {
        return activityService.getAllActivities();
    }

    // ========== GET BY ID ==========
    @GetMapping("/{id}")
    public ResponseEntity<Activity> getActivityById(@PathVariable String id) {
        return ResponseEntity.ok(activityService.getActivityById(id));
    }

    // ========== DELETE ==========
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteActivity(@PathVariable String id) {
        activityService.deleteActivity(id);
        return ResponseEntity.noContent().build();
    }

    // ========== UPDATE ==========
    @PutMapping("/{id}")
    public ResponseEntity<Activity> updateActivity(@PathVariable String id,
                                                   @RequestBody @Valid ActivityRequest request) {
        return ResponseEntity.ok(activityService.updateActivity(id, request));
    }

    // ========== AI GENERATION ==========
    @PostMapping("/generate")
    public ResponseEntity<Activity> generateActivityWithAI(@RequestBody @Valid GenerateActivityRequest request,
                                                           HttpServletRequest httpRequest) {
        // Each call costs money, so limit how often a single client can trigger it
        if (!aiRateLimiter.tryAcquire(httpRequest.getRemoteAddr())) {
            throw new TooManyRequestsException(
                    "AI generation limit reached. Please try again later.",
                    aiRateLimiter.retryAfterSeconds());
        }
        log.info("Request received to generate an activity with AI");
        return ResponseEntity.ok(activityService.generateActivityWithAI(request));
    }
}
