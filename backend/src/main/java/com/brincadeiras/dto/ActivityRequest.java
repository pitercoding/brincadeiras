package com.brincadeiras.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

/** Payload used to create and to update an activity. */
@Getter
@Setter
public class ActivityRequest {

    @Schema(example = "Paper Boat Race")
    @NotBlank
    @Size(min = 3, max = 100)
    private String title;

    @Schema(example = "Fold paper boats together, then race them across a tub of water by blowing through straws.")
    @NotBlank
    @Size(min = 10, max = 1000)
    private String description;

    @Schema(example = "[\"paper\", \"tub of water\", \"straws\"]")
    @NotEmpty
    private List<String> materials;

    @Schema(description = "Age range as min-max in years", example = "6-8")
    @NotBlank
    @Pattern(regexp = "\\d{1,2}-\\d{1,2}", message = "Format must be 'X-Y', e.g. '4-6'")
    private String ageRange;
}
