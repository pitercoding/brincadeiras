package com.brincadeiras.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class GenerateActivityRequest {

    @Schema(description = "Age range as min-max in years", example = "4-6")
    @NotBlank(message = "Age range is required")
    @Pattern(regexp = "\\d{1,2}-\\d{1,2}", message = "Format must be 'X-Y', e.g. '4-6'")
    private String ageRange;

    @Schema(description = "Optional extra suggestion for the AI", example = "Something calm that uses only paper and crayons")
    @Size(max = 300, message = "Description must have at most 300 characters")
    private String userDescription;
}
