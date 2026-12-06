package com.brincadeiras.dto;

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

    @NotBlank
    @Size(min = 3, max = 100)
    private String title;

    @NotBlank
    @Size(min = 10, max = 1000)
    private String description;

    @NotEmpty
    private List<String> materials;

    @NotBlank
    @Pattern(regexp = "\\d{1,2}-\\d{1,2}", message = "Format must be 'X-Y', e.g. '4-6'")
    private String ageRange;
}
