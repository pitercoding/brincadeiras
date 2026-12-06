package com.brincadeiras.service;

import com.brincadeiras.client.OpenAiClient;
import com.brincadeiras.dto.ActivityRequest;
import com.brincadeiras.dto.GenerateActivityRequest;
import com.brincadeiras.exception.AiServiceException;
import com.brincadeiras.model.Activity;
import com.brincadeiras.repository.ActivityRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.NoSuchElementException;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ActivityServiceTest {

    @Mock
    private ActivityRepository repository;

    @Mock
    private OpenAiClient openAiClient;

    private ActivityService service;

    @BeforeEach
    void setUp() {
        service = new ActivityService(repository, openAiClient, new ObjectMapper());
    }

    private static ActivityRequest request() {
        ActivityRequest r = new ActivityRequest();
        r.setTitle("Paper boats");
        r.setDescription("Fold paper and race the boats.");
        r.setMaterials(List.of("paper"));
        r.setAgeRange("4-6");
        return r;
    }

    private static GenerateActivityRequest generateRequest() {
        GenerateActivityRequest r = new GenerateActivityRequest();
        r.setAgeRange("4-6");
        return r;
    }

    private Activity savedWithType() {
        ArgumentCaptor<Activity> captor = ArgumentCaptor.forClass(Activity.class);
        verify(repository).save(captor.capture());
        return captor.getValue();
    }

    @Test
    void createActivitySavesAsManual() {
        when(repository.save(any(Activity.class))).thenAnswer(i -> i.getArgument(0));

        service.createActivity(request());

        assertEquals("MANUAL", savedWithType().getType());
    }

    @Test
    void createAiActivitySavesAsAi() {
        when(repository.save(any(Activity.class))).thenAnswer(i -> i.getArgument(0));

        service.createAiActivity(request());

        Activity saved = savedWithType();
        assertEquals("AI", saved.getType());
        assertEquals("Paper boats", saved.getTitle());
        assertEquals("4-6", saved.getAgeRange());
    }

    @Test
    void deleteMissingActivityThrowsNotFound() {
        when(repository.existsById("x")).thenReturn(false);

        assertThrows(NoSuchElementException.class, () -> service.deleteActivity("x"));
        verify(repository, never()).deleteById(any());
    }

    @Test
    void updateKeepsTypeAndChangesFields() {
        Activity existing = new Activity("Old", "Old description here", List.of("a"), "0-2", "AI");
        when(repository.findById("1")).thenReturn(java.util.Optional.of(existing));
        when(repository.save(any(Activity.class))).thenAnswer(i -> i.getArgument(0));

        Activity updated = service.updateActivity("1", request());

        assertEquals("Paper boats", updated.getTitle());
        assertEquals("4-6", updated.getAgeRange());
        assertEquals("AI", updated.getType());
    }

    @Test
    void generateParsesJsonAnswer() {
        when(openAiClient.generateJson(any())).thenReturn("""
                {"title":" Sock puppets ","materials":["old socks"," ","buttons"],
                 "description":"Make puppets and tell a story.","extra":"ignored"}""");

        Activity result = service.generateActivityWithAI(generateRequest());

        assertEquals("Sock puppets", result.getTitle());
        assertEquals(List.of("old socks", "buttons"), result.getMaterials());
        assertEquals("Make puppets and tell a story.", result.getDescription());
        assertEquals("4-6", result.getAgeRange());
        assertEquals("AI", result.getType());
        assertNotNull(result.getId());
        verify(repository, never()).save(any());
    }

    @Test
    void generateRejectsInvalidJson() {
        when(openAiClient.generateJson(any())).thenReturn("TITLE: not json");

        assertThrows(AiServiceException.class, () -> service.generateActivityWithAI(generateRequest()));
    }

    @Test
    void generateRejectsIncompleteAnswer() {
        when(openAiClient.generateJson(any())).thenReturn("{\"title\":\"Only a title\"}");

        assertThrows(AiServiceException.class, () -> service.generateActivityWithAI(generateRequest()));
    }
}
