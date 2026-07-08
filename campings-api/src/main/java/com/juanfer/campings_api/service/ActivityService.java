package com.juanfer.campings_api.service;

import com.juanfer.campings_api.dto.request.ActivityRegistrationRequest;
import com.juanfer.campings_api.dto.response.ActivityDto;
import com.juanfer.campings_api.model.Activity;
import com.juanfer.campings_api.model.ActivityRegistration;
import com.juanfer.campings_api.model.Stay;
import com.juanfer.campings_api.model.User;
import com.juanfer.campings_api.model.enums.RegistrationStatus;
import com.juanfer.campings_api.repository.ActivityRegistrationRepository;
import com.juanfer.campings_api.repository.ActivityRepository;
import com.juanfer.campings_api.repository.StayRepository;
import com.juanfer.campings_api.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ActivityService {

    @Autowired
    private ActivityRepository activityRepository;

    @Autowired
    private ActivityRegistrationRepository registrationRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private StayRepository stayRepository;

    @Transactional(readOnly = true)
    public List<ActivityDto> getCampingActivities(Long campingId, Long userId) {
        return activityRepository.findByCampingId(campingId).stream()
                .filter(a -> !a.isCancelled())
                .map(a -> toDto(a, userId))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ActivityDto> getCamperRegistrations(Long userId) {
        return registrationRepository.findByCamperUserId(userId).stream()
                .map(reg -> toDto(reg.getActivity(), userId))
                .collect(Collectors.toList());
    }

    @Transactional
    public void registerForActivity(Long userId, ActivityRegistrationRequest request) {
        Activity activity = activityRepository.findById(request.getActivityId())
                .orElseThrow(() -> new RuntimeException("Activity not found"));

        if (activity.isCancelled()) {
            throw new RuntimeException("Activity is cancelled");
        }

        if (!activity.isRequiresRegistration()) {
            throw new RuntimeException("This activity does not require registration");
        }

        // Check if already registered
        boolean alreadyRegistered = registrationRepository.findByCamperUserId(userId).stream()
                .anyMatch(reg -> reg.getActivity().getId().equals(request.getActivityId())
                        && reg.getStatus() != RegistrationStatus.CANCELLED);
        if (alreadyRegistered) {
            throw new RuntimeException("Already registered for this activity");
        }

        // Check capacity
        if (activity.getCapacity() != null) {
            long currentCount = activity.getRegistrations().stream()
                    .filter(r -> r.getStatus() != RegistrationStatus.CANCELLED)
                    .count();
            if (currentCount >= activity.getCapacity()) {
                throw new RuntimeException("Activity is full");
            }
        }

        User camper = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Stay stay = null;
        if (request.getStayId() != null) {
            stay = stayRepository.findById(request.getStayId())
                    .filter(s -> s.getCamperUser().getId().equals(userId))
                    .orElseThrow(() -> new RuntimeException("Stay not found or access denied"));
        }

        ActivityRegistration registration = ActivityRegistration.builder()
                .activity(activity)
                .camperUser(camper)
                .stay(stay)
                .adultsCount(request.getAdultsCount())
                .childrenCount(request.getChildrenCount())
                .status(RegistrationStatus.REGISTERED)
                .build();

        registrationRepository.save(registration);
    }

    @Transactional
    public void cancelRegistration(Long userId, Long activityId) {
        ActivityRegistration registration = registrationRepository.findByCamperUserId(userId).stream()
                .filter(reg -> reg.getActivity().getId().equals(activityId)
                        && reg.getStatus() != RegistrationStatus.CANCELLED)
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Registration not found"));

        registration.setStatus(RegistrationStatus.CANCELLED);
        registrationRepository.save(registration);
    }

    private ActivityDto toDto(Activity activity, Long userId) {
        boolean isRegistered = false;
        if (userId != null) {
            isRegistered = activity.getRegistrations().stream()
                    .anyMatch(r -> r.getCamperUser().getId().equals(userId)
                            && r.getStatus() != RegistrationStatus.CANCELLED);
        }

        long registeredCount = activity.getRegistrations().stream()
                .filter(r -> r.getStatus() != RegistrationStatus.CANCELLED)
                .count();

        return ActivityDto.builder()
                .id(activity.getId())
                .campingId(activity.getCamping().getId())
                .campingName(activity.getCamping().getName())
                .title(activity.getTitle())
                .startsAt(activity.getStartsAt())
                .endsAt(activity.getEndsAt())
                .location(activity.getLocation())
                .description(activity.getDescription())
                .imageUrl(activity.getImageUrl())
                .requiresRegistration(activity.isRequiresRegistration())
                .isPaid(activity.isPaid())
                .price(activity.getPrice())
                .capacity(activity.getCapacity())
                .registeredCount((int) registeredCount)
                .isCancelled(activity.isCancelled())
                .isUserRegistered(isRegistered)
                .build();
    }
}
