package com.juanfer.campings_api.model;

import com.juanfer.campings_api.model.enums.BookingMode;
import jakarta.persistence.*;
import jakarta.validation.constraints.Size;
import lombok.*;

@Embeddable
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CampingBookingConfig {

    @Enumerated(EnumType.STRING)
    @Column(name = "booking_mode")
    private BookingMode bookingMode;

    @Size(max = 512)
    @Column(name = "external_booking_url")
    private String externalBookingUrl;

    @Size(max = 255)
    @Column(name = "booking_email")
    private String bookingEmail;
}
