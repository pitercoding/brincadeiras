package com.brincadeiras.model;

import io.swagger.v3.oas.annotations.media.Schema;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.List;

@Document(collection = "activities")
public class Activity {

    public static final String TYPE_MANUAL = "MANUAL";
    public static final String TYPE_AI = "AI";

    @Id
    private String id;

    private String title;

    private String description;

    private List<String> materials;

    /** Age range as "min-max", e.g. "4-6". */
    private String ageRange;

    /** How the activity was created: MANUAL or AI. */
    @Schema(allowableValues = {TYPE_MANUAL, TYPE_AI})
    private String type;

    public Activity() {}

    public Activity(String title, String description,
                    List<String> materials, String ageRange, String type) {
        this.title = title;
        this.description = description;
        this.materials = materials;
        this.ageRange = ageRange;
        this.type = type;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public List<String> getMaterials() { return materials; }
    public void setMaterials(List<String> materials) { this.materials = materials; }
    public String getAgeRange() { return ageRange; }
    public void setAgeRange(String ageRange) { this.ageRange = ageRange; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
}
