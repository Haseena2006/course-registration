package com.courseregistration.dto;

import java.util.List;

public record ReviewSummaryResponse(double averageRating, long reviewCount, List<ReviewResponse> reviews) {}
