package com.juanfer.campings_api.model;

import com.juanfer.campings_api.model.enums.SocialPlatform;
import jakarta.persistence.*;
import jakarta.validation.constraints.Size;
import lombok.*;

@Entity
@Table(name = "camping_social_links",
       uniqueConstraints = @UniqueConstraint(columnNames = {"camping_id", "platform"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CampingSocialLink {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "camping_id", nullable = false)
    private Camping camping;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SocialPlatform platform;

    @Size(max = 512)
    @Column(nullable = false, length = 512)
    private String url;
}
