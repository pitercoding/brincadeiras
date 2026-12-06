package com.brincadeiras.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class GenerateActivityRequest {

    @NotBlank(message = "Age range is required")
    @Pattern(regexp = "\\d{1,2}-\\d{1,2}", message = "Format must be 'X-Y', e.g. '4-6'")
    private String ageRange;

    @Size(max = 300, message = "Description must have at most 300 characters")
    private String userDescription;
}
