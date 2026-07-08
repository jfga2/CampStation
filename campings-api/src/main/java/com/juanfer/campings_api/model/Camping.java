package com.juanfer.campings_api.model;

import com.juanfer.campings_api.model.enums.CampingType;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "campings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Camping {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Size(max = 150)
    @Column(nullable = false, length = 150)
    private String name;

    @Min(1)
    @Max(5)
    private Integer category; // estrellas

    @Enumerated(EnumType.STRING)
    @Column(name = "camping_type")
    private CampingType campingType;

    @Size(max = 300)
    @Column(name = "short_description", length = 300)
    private String shortDescription;

    @Column(name = "long_description", columnDefinition = "TEXT")
    private String longDescription;

    @Size(max = 255)
    @Email
    private String email;

    @Size(max = 30)
    @Column(length = 30)
    private String phone;

    @Size(max = 512)
    @Column(length = 512)
    private String website;

    // --- Dirección (embeddable) ---
    @Embedded
    private CampingAddress address;

    // --- Info de apertura ---
    @Size(max = 500)
    @Column(name = "opening_info_text", length = 500)
    private String openingInfoText;

    // --- Reservas (embeddable) ---
    @Embedded
    private CampingBookingConfig bookingConfig;

    // --- Estado ---
    @Builder.Default
    @Column(name = "is_active")
    private boolean isActive = true;

    // --- Optimistic locking ---
    @Version
    private Long version;

    // --- Timestamps ---
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // --- Relaciones (owned collections) ---

    @Builder.Default
    @OneToMany(mappedBy = "camping", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<AccommodationType> accommodationTypes = new ArrayList<>();

    @Builder.Default
    @OneToMany(mappedBy = "camping", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<CampingMedia> media = new ArrayList<>();

    @Builder.Default
    @OneToMany(mappedBy = "camping", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<CampingSeason> seasons = new ArrayList<>();

    @Builder.Default
    @OneToMany(mappedBy = "camping", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<CampingSocialLink> socialLinks = new ArrayList<>();

    @Builder.Default
    @OneToMany(mappedBy = "camping", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<CampingService> services = new ArrayList<>();
}
