package com.brincadeiras.controller;

import com.brincadeiras.config.RateLimiter;
import com.brincadeiras.dto.ActivityRequest;
import com.brincadeiras.dto.GenerateActivityRequest;
import com.brincadeiras.exception.TooManyRequestsException;
import com.brincadeiras.model.Activity;
import com.brincadeiras.service.ActivityService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import com.brincadeiras.config.OpenApiConfig;
import com.brincadeiras.dto.ErrorResponse;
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
@Tag(name = "Activities", description = "Browse, create and manage play activities, and generate new ones with AI")
public class ActivityController {

    private final ActivityService activityService;
    private final RateLimiter aiRateLimiter;

    // ========== CREATE (MANUAL) ==========
    @Operation(summary = "Create an activity", description = "Saves a manually written activity (type MANUAL).")
    @ApiResponse(responseCode = "201", description = "Activity created")
    @ApiResponse(responseCode = "400", description = "Invalid payload", content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    @PostMapping
    public ResponseEntity<Activity> createActivity(@RequestBody @Valid ActivityRequest request) {
        Activity created = activityService.createActivity(request);
        return ResponseEntity.status(201).body(created);
    }

    // ========== CREATE (FROM AN AI-GENERATED ACTIVITY) ==========
    @Operation(summary = "Save an AI-generated activity", description = "Saves an activity previously returned by the generate endpoint (type AI).")
    @ApiResponse(responseCode = "201", description = "Activity created")
    @ApiResponse(responseCode = "400", description = "Invalid payload", content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    @PostMapping("/ai")
    public ResponseEntity<Activity> createAiActivity(@RequestBody @Valid ActivityRequest request) {
        Activity created = activityService.createAiActivity(request);
        return ResponseEntity.status(201).body(created);
    }

    // ========== LIST ALL ==========
    @Operation(summary = "List all activities")
    @GetMapping
    public List<Activity> getAllActivities() {
        return activityService.getAllActivities();
    }

    // ========== GET BY ID ==========
    @Operation(summary = "Get an activity by id")
    @ApiResponse(responseCode = "404", description = "Activity not found", content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    @GetMapping("/{id}")
    public ResponseEntity<Activity> getActivityById(@PathVariable String id) {
        return ResponseEntity.ok(activityService.getActivityById(id));
    }

    // ========== DELETE ==========
    @Operation(summary = "Delete an activity", description = "Requires the admin key.",
            security = @SecurityRequirement(name = OpenApiConfig.ADMIN_KEY_SCHEME))
    @ApiResponse(responseCode = "204", description = "Activity deleted")
    @ApiResponse(responseCode = "401", description = "Missing or invalid admin key", content = @Content)
    @ApiResponse(responseCode = "404", description = "Activity not found", content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteActivity(@PathVariable String id) {
        activityService.deleteActivity(id);
        return ResponseEntity.noContent().build();
    }

    // ========== UPDATE ==========
    @Operation(summary = "Update an activity", description = "Requires the admin key.",
            security = @SecurityRequirement(name = OpenApiConfig.ADMIN_KEY_SCHEME))
    @ApiResponse(responseCode = "400", description = "Invalid payload", content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    @ApiResponse(responseCode = "401", description = "Missing or invalid admin key", content = @Content)
    @ApiResponse(responseCode = "404", description = "Activity not found", content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    @PutMapping("/{id}")
    public ResponseEntity<Activity> updateActivity(@PathVariable String id,
                                                   @RequestBody @Valid ActivityRequest request) {
        return ResponseEntity.ok(activityService.updateActivity(id, request));
    }

    // ========== AI GENERATION ==========
    @Operation(summary = "Generate an activity with AI",
            description = "Asks OpenAI for a new activity. The result is returned but not saved; use POST /activities/ai to keep it. Rate limited per client IP.")
    @ApiResponse(responseCode = "400", description = "Invalid payload", content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    @ApiResponse(responseCode = "429", description = "Rate limit reached (see the Retry-After header)", content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    @ApiResponse(responseCode = "502", description = "The AI service failed or returned an unusable answer", content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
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
