package com.brincadeiras.controller;

import com.brincadeiras.config.RateLimiter;
import com.brincadeiras.config.SecurityConfig;
import com.brincadeiras.controller.advice.GlobalExceptionHandler;
import com.brincadeiras.exception.AiServiceException;
import com.brincadeiras.model.Activity;
import com.brincadeiras.service.ActivityService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.NoSuchElementException;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** HTTP layer tests: routing, validation, security rules and error responses. */
@WebMvcTest(ActivityController.class)
@Import({SecurityConfig.class, GlobalExceptionHandler.class})
@TestPropertySource(properties = "app.admin-key=test-admin-key")
class ActivityControllerTest {

    private static final String ADMIN_HEADER = "X-Admin-Key";
    private static final String ADMIN_KEY = "test-admin-key";

    private static final String VALID_BODY = """
            {"title":"Paper boats","description":"Fold paper and race the boats.",
             "materials":["paper"],"ageRange":"4-6"}""";

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ActivityService activityService;

    @MockitoBean
    private RateLimiter rateLimiter;

    private static Activity activity(String type) {
        Activity a = new Activity("Paper boats", "Fold paper and race the boats.", List.of("paper"), "4-6", type);
        a.setId("1");
        return a;
    }

    // ---------------------------------------------------------------- reads

    @Test
    void listIsPublic() throws Exception {
        when(activityService.getAllActivities()).thenReturn(List.of(activity("MANUAL")));

        mockMvc.perform(get("/activities"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].title").value("Paper boats"))
                .andExpect(jsonPath("$[0].ageRange").value("4-6"));
    }

    @Test
    void unknownIdReturns404() throws Exception {
        when(activityService.getActivityById("nope")).thenThrow(new NoSuchElementException("Activity not found"));

        mockMvc.perform(get("/activities/nope"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Activity not found"));
    }

    // ---------------------------------------------------------------- create

    @Test
    void createIsPublicAndReturns201() throws Exception {
        when(activityService.createActivity(any())).thenReturn(activity("MANUAL"));

        mockMvc.perform(post("/activities").contentType(MediaType.APPLICATION_JSON).content(VALID_BODY))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.type").value("MANUAL"));
    }

    @Test
    void createRejectsInvalidAgeRange() throws Exception {
        String body = VALID_BODY.replace("4-6", "4-6 anos");

        mockMvc.perform(post("/activities").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.containsString("ageRange")));
        verify(activityService, never()).createActivity(any());
    }

    @Test
    void createRejectsShortTitleAndEmptyMaterials() throws Exception {
        String body = """
                {"title":"ab","description":"Fold paper and race the boats.","materials":[],"ageRange":"4-6"}""";

        mockMvc.perform(post("/activities").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isBadRequest());
    }

    @Test
    void createRejectsMalformedJson() throws Exception {
        mockMvc.perform(post("/activities").contentType(MediaType.APPLICATION_JSON).content("{not json"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Invalid request body"));
    }

    @Test
    void createAiActivityIsPublicAndReturns201() throws Exception {
        when(activityService.createAiActivity(any())).thenReturn(activity("AI"));

        mockMvc.perform(post("/activities/ai").contentType(MediaType.APPLICATION_JSON).content(VALID_BODY))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.type").value("AI"));
    }

    // ---------------------------------------------------------------- update / delete (admin key)

    @Test
    void updateWithoutKeyReturns401() throws Exception {
        mockMvc.perform(put("/activities/1").contentType(MediaType.APPLICATION_JSON).content(VALID_BODY))
                .andExpect(status().isUnauthorized());
        verify(activityService, never()).updateActivity(any(), any());
    }

    @Test
    void updateWithWrongKeyReturns401() throws Exception {
        mockMvc.perform(put("/activities/1").header(ADMIN_HEADER, "wrong")
                        .contentType(MediaType.APPLICATION_JSON).content(VALID_BODY))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void updateWithKeyReturns200() throws Exception {
        when(activityService.updateActivity(eq("1"), any())).thenReturn(activity("MANUAL"));

        mockMvc.perform(put("/activities/1").header(ADMIN_HEADER, ADMIN_KEY)
                        .contentType(MediaType.APPLICATION_JSON).content(VALID_BODY))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("1"));
    }

    @Test
    void deleteWithoutKeyReturns401() throws Exception {
        mockMvc.perform(delete("/activities/1"))
                .andExpect(status().isUnauthorized());
        verify(activityService, never()).deleteActivity(any());
    }

    @Test
    void deleteWithKeyReturns204() throws Exception {
        mockMvc.perform(delete("/activities/1").header(ADMIN_HEADER, ADMIN_KEY))
                .andExpect(status().isNoContent());
        verify(activityService).deleteActivity("1");
    }

    @Test
    void deleteMissingActivityReturns404() throws Exception {
        doThrow(new NoSuchElementException("Activity not found")).when(activityService).deleteActivity("nope");

        mockMvc.perform(delete("/activities/nope").header(ADMIN_HEADER, ADMIN_KEY))
                .andExpect(status().isNotFound());
    }

    // ---------------------------------------------------------------- AI generation

    @Test
    void generateReturnsActivityWhenUnderLimit() throws Exception {
        when(rateLimiter.tryAcquire(any())).thenReturn(true);
        when(activityService.generateActivityWithAI(any())).thenReturn(activity("AI"));

        mockMvc.perform(post("/activities/generate").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"ageRange\":\"4-6\",\"userDescription\":\"calm\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.type").value("AI"));
    }

    @Test
    void generateRejectsInvalidInputWithoutConsumingTheLimit() throws Exception {
        mockMvc.perform(post("/activities/generate").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"ageRange\":\"abc\"}"))
                .andExpect(status().isBadRequest());
        verify(rateLimiter, never()).tryAcquire(any());
    }

    @Test
    void generateRejectsTooLongDescription() throws Exception {
        String longText = "x".repeat(301);

        mockMvc.perform(post("/activities/generate").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"ageRange\":\"4-6\",\"userDescription\":\"" + longText + "\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void generateReturns429WithRetryAfterWhenLimitReached() throws Exception {
        when(rateLimiter.tryAcquire(any())).thenReturn(false);
        when(rateLimiter.retryAfterSeconds()).thenReturn(600L);

        mockMvc.perform(post("/activities/generate").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"ageRange\":\"4-6\"}"))
                .andExpect(status().isTooManyRequests())
                .andExpect(header().string("Retry-After", "600"));
        verify(activityService, never()).generateActivityWithAI(any());
    }

    @Test
    void generateReturns502WhenAiFails() throws Exception {
        when(rateLimiter.tryAcquire(any())).thenReturn(true);
        when(activityService.generateActivityWithAI(any())).thenThrow(new AiServiceException("boom", null));

        mockMvc.perform(post("/activities/generate").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"ageRange\":\"4-6\"}"))
                .andExpect(status().isBadGateway())
                .andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.not(org.hamcrest.Matchers.containsString("boom"))));
    }

    // ---------------------------------------------------------------- errors

    @Test
    void unexpectedErrorsDoNotLeakDetails() throws Exception {
        when(activityService.getAllActivities()).thenThrow(new IllegalStateException("db password is secret"));

        mockMvc.perform(get("/activities"))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.message").value("Internal server error"));
    }
}
