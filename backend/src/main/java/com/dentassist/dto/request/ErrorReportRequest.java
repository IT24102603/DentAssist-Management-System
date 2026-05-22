package com.dentassist.dto.request;

public class ErrorReportRequest {
    private String errorTitle;
    private String errorDescription;
    private String severity;
    private String errorLocation;
    private String stepsToReproduce;
    private String browserInfo;
    
    // Constructors
    public ErrorReportRequest() {}
    
    public ErrorReportRequest(String errorTitle, String errorDescription, String severity) {
        this.errorTitle = errorTitle;
        this.errorDescription = errorDescription;
        this.severity = severity;
    }
    
    // Getters and Setters
    public String getErrorTitle() {
        return errorTitle;
    }
    
    public void setErrorTitle(String errorTitle) {
        this.errorTitle = errorTitle;
    }
    
    public String getErrorDescription() {
        return errorDescription;
    }
    
    public void setErrorDescription(String errorDescription) {
        this.errorDescription = errorDescription;
    }
    
    public String getSeverity() {
        return severity;
    }
    
    public void setSeverity(String severity) {
        this.severity = severity;
    }
    
    public String getErrorLocation() {
        return errorLocation;
    }
    
    public void setErrorLocation(String errorLocation) {
        this.errorLocation = errorLocation;
    }
    
    public String getStepsToReproduce() {
        return stepsToReproduce;
    }
    
    public void setStepsToReproduce(String stepsToReproduce) {
        this.stepsToReproduce = stepsToReproduce;
    }
    
    public String getBrowserInfo() {
        return browserInfo;
    }
    
    public void setBrowserInfo(String browserInfo) {
        this.browserInfo = browserInfo;
    }
}

