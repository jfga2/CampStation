package com.juanfer.campings_api.service;

import com.juanfer.campings_api.dto.request.UpdateCamperProfileRequest;
import com.juanfer.campings_api.dto.response.CamperProfileDto;
import com.juanfer.campings_api.model.CamperProfile;
import com.juanfer.campings_api.model.User;
import com.juanfer.campings_api.repository.CamperProfileRepository;
import com.juanfer.campings_api.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CamperService {

    @Autowired
    private CamperProfileRepository camperProfileRepository;

    @Autowired
    private UserRepository userRepository;

    public CamperProfileDto getProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        CamperProfile profile = camperProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Camper profile not found"));

        return CamperProfileDto.builder()
                .id(user.getId())
                .email(user.getEmail())
                .firstName(profile.getFirstName())
                .lastName(profile.getLastName())
                .phone(profile.getPhone())
                .birthDate(profile.getBirthDate())
                .avatarUrl(profile.getAvatarUrl())
                .build();
    }

    @Transactional
    public CamperProfileDto updateProfile(Long userId, UpdateCamperProfileRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        CamperProfile profile = camperProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Camper profile not found"));

        if (request.getFirstName() != null) {
            profile.setFirstName(request.getFirstName());
        }
        if (request.getLastName() != null) {
            profile.setLastName(request.getLastName());
        }
        if (request.getPhone() != null) {
            profile.setPhone(request.getPhone());
        }
        if (request.getBirthDate() != null) {
            profile.setBirthDate(request.getBirthDate());
        }
        if (request.getAvatarUrl() != null) {
            profile.setAvatarUrl(request.getAvatarUrl());
        }

        camperProfileRepository.save(profile);

        return CamperProfileDto.builder()
                .id(user.getId())
                .email(user.getEmail())
                .firstName(profile.getFirstName())
                .lastName(profile.getLastName())
                .phone(profile.getPhone())
                .birthDate(profile.getBirthDate())
                .avatarUrl(profile.getAvatarUrl())
                .build();
    }
}
