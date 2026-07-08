package com.juanfer.campings_api.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateNotificationPreferenceRequest {

    @NotNull
    private Boolean pushEnabled;
}
