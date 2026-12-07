package com.hirehub.dto.response;

import java.time.LocalDateTime;

public class ResumeResponse {
    private Long id;
    private String fileName;
    private String contentType;
    private Long fileSize;
    private boolean primaryResume;
    private LocalDateTime uploadedAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getFileName() { return fileName; }
    public void setFileName(String fileName) { this.fileName = fileName; }

    public String getContentType() { return contentType; }
    public void setContentType(String contentType) { this.contentType = contentType; }

    public Long getFileSize() { return fileSize; }
    public void setFileSize(Long fileSize) { this.fileSize = fileSize; }

    public boolean isPrimaryResume() { return primaryResume; }
    public void setPrimaryResume(boolean primaryResume) { this.primaryResume = primaryResume; }

    public LocalDateTime getUploadedAt() { return uploadedAt; }
    public void setUploadedAt(LocalDateTime uploadedAt) { this.uploadedAt = uploadedAt; }
}
