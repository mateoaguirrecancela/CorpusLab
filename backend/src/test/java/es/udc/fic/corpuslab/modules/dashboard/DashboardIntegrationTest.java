package es.udc.fic.corpuslab.modules.dashboard;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.Instant;
import java.util.Map;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.json.JsonMapper;

import es.udc.fic.corpuslab.AbstractIntegrationTest;
import es.udc.fic.corpuslab.modules.auth.entities.User;
import es.udc.fic.corpuslab.modules.auth.fixtures.UserLoginRequestTestBuilder;
import es.udc.fic.corpuslab.modules.auth.fixtures.UserTestBuilder;
import es.udc.fic.corpuslab.modules.auth.repositories.OAuthLoginCodeRepository;
import es.udc.fic.corpuslab.modules.auth.repositories.PasswordResetTokenRepository;
import es.udc.fic.corpuslab.modules.auth.repositories.UserRepository;
import es.udc.fic.corpuslab.modules.notification.repositories.NotificationRepository;
import es.udc.fic.corpuslab.modules.project.fixtures.ProjectParticipantTestBuilder;
import es.udc.fic.corpuslab.modules.project.fixtures.ProjectTestBuilder;
import es.udc.fic.corpuslab.modules.project.shared.entities.Annotation;
import es.udc.fic.corpuslab.modules.project.shared.entities.DatasetItem;
import es.udc.fic.corpuslab.modules.project.shared.entities.Project;
import es.udc.fic.corpuslab.modules.project.shared.enums.ProjectParticipantRole;
import es.udc.fic.corpuslab.modules.project.shared.repositories.AnnotationRepository;
import es.udc.fic.corpuslab.modules.project.shared.repositories.DatasetItemRepository;
import es.udc.fic.corpuslab.modules.project.shared.repositories.ProjectParticipantRepository;
import es.udc.fic.corpuslab.modules.project.shared.repositories.ProjectRepository;
import es.udc.fic.corpuslab.modules.researchgroup.entities.ResearchGroup;
import es.udc.fic.corpuslab.modules.researchgroup.fixtures.ResearchGroupTestBuilder;
import es.udc.fic.corpuslab.modules.researchgroup.repositories.ResearchGroupInvitationRepository;
import es.udc.fic.corpuslab.modules.researchgroup.repositories.ResearchGroupMemberRepository;
import es.udc.fic.corpuslab.modules.researchgroup.repositories.ResearchGroupRepository;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class DashboardIntegrationTest extends AbstractIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private OAuthLoginCodeRepository oauthLoginCodeRepository;

    @Autowired
    private PasswordResetTokenRepository passwordResetTokenRepository;

    @Autowired
    private ResearchGroupInvitationRepository invitationRepository;

    @Autowired
    private ResearchGroupMemberRepository memberRepository;

    @Autowired
    private AnnotationRepository annotationRepository;

    @Autowired
    private DatasetItemRepository datasetItemRepository;

    @Autowired
    private ProjectParticipantRepository projectParticipantRepository;

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private ResearchGroupRepository researchGroupRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private final ObjectMapper objectMapper = JsonMapper.builder().findAndAddModules().build();

    @BeforeEach
    void cleanData() {
        notificationRepository.deleteAll();
        oauthLoginCodeRepository.deleteAll();
        passwordResetTokenRepository.deleteAll();
        invitationRepository.deleteAll();
        memberRepository.deleteAll();
        datasetItemRepository.deleteAll();
        projectParticipantRepository.deleteAll();
        projectRepository.deleteAll();
        researchGroupRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    void metricsShouldReturnOkForAuthenticatedUser() throws Exception {
        createUser("dashboard.metrics@example.com");
        String session = loginAs("dashboard.metrics@example.com");

        mockMvc.perform(get("/api/dashboard/metrics")
                .header("Authorization", "Bearer " + session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.activeProjects").value(0))
                .andExpect(jsonPath("$.activeResearchGroups").value(0))
                .andExpect(jsonPath("$.pendingAnnotations").value(0));
    }

    @Test
    void annotationTrendsShouldReturnOkForAuthenticatedUser() throws Exception {
        createUser("dashboard.trends@example.com");
        String session = loginAs("dashboard.trends@example.com");

        mockMvc.perform(get("/api/dashboard/annotation-trends")
                .header("Authorization", "Bearer " + session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.series").isArray())
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    void projectsShouldReturnOkForAuthenticatedUser() throws Exception {
        createUser("dashboard.projects@example.com");
        String session = loginAs("dashboard.projects@example.com");

        mockMvc.perform(get("/api/dashboard/projects")
                .header("Authorization", "Bearer " + session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.recentProjects").isArray())
                .andExpect(jsonPath("$.advancedProjects").isArray());
    }

    @Test
    void metricsShouldReturnUnauthorizedWithoutSession() throws Exception {
        mockMvc.perform(get("/api/dashboard/metrics"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void endpointsShouldDescribeTheActiveProjectsOfTheUser() throws Exception {
        String email = "dashboard.populated@example.com";
        User user = createUser(email);
        ResearchGroup group = researchGroupRepository.save(
                ResearchGroupTestBuilder.validGroup().withName("Dashboard Group").build());
        Project project = projectRepository.save(ProjectTestBuilder.validProject()
                .withName("Dashboard Project")
                .withDescription("Dashboard description")
                .withResearchGroup(group)
                .build());
        projectParticipantRepository.save(ProjectParticipantTestBuilder.validParticipant()
                .withUser(user)
                .withProject(project)
                .withRole(ProjectParticipantRole.CREATOR)
                .build());
        DatasetItem annotatedItem = createDatasetItem(project, 0, Map.of("stepCount", 1));
        // Items uploaded by old versions do not have stepCount.
        createDatasetItem(project, 1, Map.of("text", "Sample"));
        createAnnotationWithWarning(annotatedItem, user);
        String session = loginAs(email);

        mockMvc.perform(get("/api/dashboard/metrics")
                .header("Authorization", "Bearer " + session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(8))
                .andExpect(jsonPath("$.activeProjects").value(1))
                .andExpect(jsonPath("$.activeResearchGroups").value(1))
                .andExpect(jsonPath("$.annotationsToday").value(1))
                .andExpect(jsonPath("$.annotationsYesterday").value(0))
                .andExpect(jsonPath("$.pendingAnnotations").value(1))
                .andExpect(jsonPath("$.pendingProjects").value(1))
                .andExpect(jsonPath("$.openAlerts").value(1))
                .andExpect(jsonPath("$.alertsSinceYesterday").value(1));

        mockMvc.perform(get("/api/dashboard/annotation-trends")
                .header("Authorization", "Bearer " + session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.series.length()").value(1))
                .andExpect(jsonPath("$.series[0].dataKey").value("researchGroup" + group.getId()))
                .andExpect(jsonPath("$.series[0].name").value("Dashboard Group"))
                .andExpect(jsonPath("$.series[0].color").value("#312e81"))
                .andExpect(jsonPath("$.data.length()").value(7));

        mockMvc.perform(get("/api/dashboard/projects")
                .header("Authorization", "Bearer " + session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.advancedProjects.length()").value(1))
                .andExpect(jsonPath("$.recentProjects.length()").value(1))
                .andExpect(jsonPath("$.recentProjects[0].length()").value(8))
                .andExpect(jsonPath("$.recentProjects[0].id").value(project.getId()))
                .andExpect(jsonPath("$.recentProjects[0].name").value("Dashboard Project"))
                .andExpect(jsonPath("$.recentProjects[0].description").value("Dashboard description"))
                .andExpect(jsonPath("$.recentProjects[0].completionPercentage").value(50))
                .andExpect(jsonPath("$.recentProjects[0].pendingAnnotations").value(1))
                .andExpect(jsonPath("$.recentProjects[0].participantRole").value("CREATOR"))
                .andExpect(jsonPath("$.recentProjects[0].researchGroupName").value("Dashboard Group"))
                .andExpect(jsonPath("$.recentProjects[0].updatedAt").isString());

        mockMvc.perform(get("/api/projects/" + project.getId())
                .header("Authorization", "Bearer " + session))
                .andExpect(status().isOk());
    }

    private DatasetItem createDatasetItem(Project project, int index, Map<String, Object> content) {
        DatasetItem item = new DatasetItem();
        item.setProject(project);
        item.setItemIndex(index);
        item.setContent(content);
        return datasetItemRepository.save(item);
    }

    private void createAnnotationWithWarning(DatasetItem item, User user) {
        Annotation annotation = new Annotation();
        annotation.setDatasetItem(item);
        annotation.setUser(user);
        annotation.setStepIndex(0);
        annotation.setPayload(Map.of("label", "positive"));
        annotation.setWarning(true);
        annotation.setWarningMarkedByUser(user);
        annotation.setWarningMarkedAt(Instant.now());
        annotationRepository.save(annotation);
    }

    private User createUser(String email) {
        return userRepository.save(UserTestBuilder.validUser()
                .withEmail(email)
                .withPasswordHash(passwordEncoder.encode("strong-password"))
                .build());
    }

    private String loginAs(String email) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(
                        UserLoginRequestTestBuilder.validRequest()
                                .withEmail(email)
                                .build())))
                .andExpect(status().isOk())
                .andReturn();

        return objectMapper.readTree(result.getResponse().getContentAsString()).get("token").asText();
    }
}
