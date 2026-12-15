
package com.jeevcare.jeevcare.repository;

import com.jeevcare.jeevcare.entity.HospitalSettings;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface HospitalSettingsRepository
        extends JpaRepository<HospitalSettings, Long> {
}
