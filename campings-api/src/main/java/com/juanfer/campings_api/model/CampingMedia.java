package com.juanfer.campings_api.model;

import com.juanfer.campings_api.model.enums.MediaType;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "camping_media")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CampingMedia {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "camping_id", nullable = false)
    private Camping camping;

    @Enumerated(EnumType.STRING)
    @Column(name = "media_type", nullable = false)
    private MediaType mediaType;

    @Column(nullable = false)
    private String url;

    private String title;

    @Builder.Default
    @Column(name = "sort_order")
    private int sortOrder = 0;
}
