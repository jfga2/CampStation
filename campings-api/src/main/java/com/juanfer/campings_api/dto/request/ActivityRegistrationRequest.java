package com.juanfer.campings_api.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ActivityRegistrationRequest {

    @NotNull
    private Long activityId;

    private Long stayId; // opcional

    @Min(1)
    private int adultsCount = 1;

    @Min(0)
    private int childrenCount = 0;
}
