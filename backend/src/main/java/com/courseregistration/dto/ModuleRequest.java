package com.courseregistration.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ModuleRequest(@Min(1) int moduleOrder,
                            @NotBlank @Size(max = 150) String title,
                            @Size(max = 2000) String description) {}
