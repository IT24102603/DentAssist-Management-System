package com.dentassist.service;

import java.util.List;
import com.dentassist.dto.request.ErrorReportRequest;
import com.dentassist.dto.response.ErrorReportResponse;

public interface ErrorReportService {
    ErrorReportResponse createErrorReport(ErrorReportRequest request, String reporterEmail);
    List<ErrorReportResponse> getAllErrorReports();
    List<ErrorReportResponse> getErrorReportsByReporter(String reporterEmail);
    List<ErrorReportResponse> getActiveErrorReports();
    ErrorReportResponse updateErrorReportStatus(Long reportId, String status, String itNotes);
    ErrorReportResponse assignErrorReport(Long reportId, String assignedToEmail);
    ErrorReportResponse resolveErrorReport(Long reportId, String resolution, String itNotes);
}

