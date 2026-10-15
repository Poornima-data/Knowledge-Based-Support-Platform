package com.resolution.platform;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class ResolutionPlatformApplication {

    public static void main(String[] args) {
        SpringApplication.run(ResolutionPlatformApplication.class, args);
        System.out.println("==========================================================");
        System.out.println(" Customer Service Knowledge Resolution Platform Backend ");
        System.out.println(" Server successfully running on: http://localhost:8080    ");
        System.out.println("==========================================================");
    }
}
