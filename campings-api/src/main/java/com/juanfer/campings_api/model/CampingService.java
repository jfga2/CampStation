package com.juanfer.campings_api.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "camping_services",
       uniqueConstraints = @UniqueConstraint(columnNames = {"camping_id", "service_catalog_id"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CampingService {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "camping_id", nullable = false)
    private Camping camping;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "service_catalog_id", nullable = false)
    private ServiceCatalog serviceCatalog;

    @Column(name = "custom_description", columnDefinition = "TEXT")
    private String customDescription;

    @Column(name = "image_url")
    private String imageUrl;

    @Builder.Default
    @Column(name = "reservable_from_app")
    private boolean reservableFromApp = false;

    @Builder.Default
    @Column(name = "is_active")
    private boolean isActive = true;
}
