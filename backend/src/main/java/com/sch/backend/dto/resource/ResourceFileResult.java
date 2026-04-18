package com.sch.backend.dto.resource;

import org.springframework.core.io.Resource;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ResourceFileResult {
    private Resource resource;
    private String fileName;
}
