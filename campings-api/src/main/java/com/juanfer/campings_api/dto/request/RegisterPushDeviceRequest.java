package com.juanfer.campings_api.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RegisterPushDeviceRequest {

    @NotBlank
    private String deviceToken;

    /** Plataforma del dispositivo: WEB, ANDROID o IOS. Por defecto WEB. */
    private String platform;
}
