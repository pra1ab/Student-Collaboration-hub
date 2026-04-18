package com.sch.backend.service;

import com.sch.backend.dto.resource.ClassCategoryResponse;
import com.sch.backend.dto.resource.ResourceFileResult;
import com.sch.backend.dto.resource.ResourceResponse;
import com.sch.backend.dto.resource.StudentSummaryResponse;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface ResourceService {

    /** Admin: all classes. Teacher: only classes they own (createdBy). */
    List<ClassCategoryResponse> getAllClassCategories(String userEmail);

    /** Only owner teacher or admin can view students in a class. */
    List<StudentSummaryResponse> getStudentsInClassCategory(Long classCategoryId, String userEmail);

    /** Creates a class owned by the given teacher (creatorEmail). */
    ClassCategoryResponse createClassCategory(String name, String description, String creatorEmail);

    ResourceResponse uploadResource(String title, String description, Long classCategoryId, MultipartFile file, String uploaderEmail);

    List<ResourceResponse> getResourcesForCurrentUser(String userEmail, boolean isTeacher);

    ResourceResponse getResourceById(Long resourceId, String userEmail, boolean isTeacher);

    ResourceFileResult getResourceFile(Long resourceId, String userEmail, boolean isTeacher);

    void deleteResource(Long resourceId, String userEmail);
}
