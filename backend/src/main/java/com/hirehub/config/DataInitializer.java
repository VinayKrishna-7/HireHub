package com.hirehub.config;

import com.hirehub.entity.Role;
import com.hirehub.entity.enums.RoleName;
import com.hirehub.repository.RoleRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final RoleRepository roleRepository;

    public DataInitializer(RoleRepository roleRepository) {
        this.roleRepository = roleRepository;
    }

    @Override
    public void run(String... args) {
        ensureRole(RoleName.ROLE_JOB_SEEKER);
        ensureRole(RoleName.ROLE_RECRUITER);
        ensureRole(RoleName.ROLE_ADMIN);
    }

    private void ensureRole(RoleName roleName) {
        roleRepository.findByName(roleName)
                .orElseGet(() -> roleRepository.save(new Role(roleName)));
    }
}
