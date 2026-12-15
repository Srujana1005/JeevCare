
package com.jeevcare.jeevcare.service;

import com.jeevcare.jeevcare.dto.SettingsRequest;
import com.jeevcare.jeevcare.entity.HospitalSettings;
import com.jeevcare.jeevcare.repository.HospitalSettingsRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SettingsService {

    private final HospitalSettingsRepository settingsRepository;

    public SettingsService(HospitalSettingsRepository settingsRepository) {
        this.settingsRepository = settingsRepository;
    }

    @Transactional(readOnly = true)
    public HospitalSettings getSettings() {
        return settingsRepository.findAll()
                .stream()
                .findFirst()
                .orElseGet(HospitalSettings::new);
    }

    @Transactional
    public HospitalSettings updateSettings(SettingsRequest request) {

        if (request.getRecordsPerPage() == null ||
                !java.util.List.of(5, 10, 20, 50)
                        .contains(request.getRecordsPerPage())) {
            throw new IllegalArgumentException(
                    "Records per page must be 5, 10, 20, or 50."
            );
        }

        if (!java.util.List.of("dd-MM-yyyy", "MM-dd-yyyy", "yyyy-MM-dd")
                .contains(request.getDateFormat())) {
            throw new IllegalArgumentException("Invalid date format.");
        }

        if (!java.util.List.of("12-hour", "24-hour")
                .contains(request.getTimeFormat())) {
            throw new IllegalArgumentException("Invalid time format.");
        }

        HospitalSettings settings = settingsRepository.findAll()
                .stream()
                .findFirst()
                .orElseGet(HospitalSettings::new);

        settings.setHospitalName(request.getHospitalName());
        settings.setAddress(request.getAddress());
        settings.setPhone(request.getPhone());
        settings.setEmail(request.getEmail());

        settings.setNotifyPatientRegistration(request.isNotifyPatientRegistration());
        settings.setNotifyAdmission(request.isNotifyAdmission());
        settings.setNotifyDischarge(request.isNotifyDischarge());
        settings.setNotifyReadmission(request.isNotifyReadmission());
        settings.setNotifyBedUpdates(request.isNotifyBedUpdates());

        settings.setDateFormat(request.getDateFormat());
        settings.setTimeFormat(request.getTimeFormat());
        settings.setRecordsPerPage(request.getRecordsPerPage());

        return settingsRepository.save(settings);
    }
}
