package com.juanfer.campings_api.model;

import com.juanfer.campings_api.model.enums.StayStatus;
import com.juanfer.campings_api.model.enums.LinkMethod;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.Check;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "stays")
@Check(constraints = "check_out_date IS NULL OR check_out_date >= check_in_date")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Stay {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "camping_id", nullable = false)
    private Camping camping;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "camper_user_id", nullable = false)
    private User camperUser;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "accommodation_type_id")
    private AccommodationType accommodationType;

    @Column(name = "check_in_date", nullable = false)
    private LocalDate checkInDate;

    @Column(name = "check_out_date")
    private LocalDate checkOutDate;

    @Builder.Default
    @Column(name = "adults_count")
    private int adultsCount = 1;

    @Builder.Default
    @Column(name = "children_count")
    private int childrenCount = 0;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StayStatus status;

    @Enumerated(EnumType.STRING)
    @Column(name = "linked_by_method", nullable = false)
    private LinkMethod linkedByMethod;

    @Column(name = "external_reference")
    private String externalReference;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Version
    private Long version;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
