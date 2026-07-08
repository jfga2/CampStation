package com.juanfer.campings_api.model;

import com.juanfer.campings_api.model.enums.ReservationStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "service_reservations")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ServiceReservation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "camping_service_id", nullable = false)
    private CampingService campingService;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "camper_user_id", nullable = false)
    private User camperUser;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "stay_id")
    private Stay stay; // nullable: puede o no estar vinculada a una estancia

    @Column(name = "requested_datetime")
    private LocalDateTime requestedDatetime;

    @Builder.Default
    @Column(name = "adults_count")
    private int adultsCount = 1;

    @Builder.Default
    @Column(name = "children_count")
    private int childrenCount = 0;

    @Column(columnDefinition = "TEXT")
    private String message;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ReservationStatus status;

    @Version
    private Long version;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
