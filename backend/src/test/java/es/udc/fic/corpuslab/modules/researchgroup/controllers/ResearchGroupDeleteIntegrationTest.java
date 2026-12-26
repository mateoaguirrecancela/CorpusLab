package es.udc.fic.corpuslab.modules.researchgroup.controllers;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.json.JsonMapper;
import es.udc.fic.corpuslab.AbstractIntegrationTest;
import es.udc.fic.corpuslab.modules.auth.entities.User;
import es.udc.fic.corpuslab.modules.auth.fixtures.UserLoginRequestTestBuilder;
import es.udc.fic.corpuslab.modules.auth.fixtures.UserTestBuilder;
import es.udc.fic.corpuslab.modules.auth.repositories.UserRepository;
import es.udc.fic.corpuslab.modules.notification.entities.Notification;
import es.udc.fic.corpuslab.modules.notification.enums.NotificationType;
import es.udc.fic.corpuslab.modules.notification.repositories.NotificationRepository;
import es.udc.fic.corpuslab.modules.project.fixtures.ProjectParticipantTestBuilder;
import es.udc.fic.corpuslab.modules.project.fixtures.ProjectTestBuilder;
import es.udc.fic.corpuslab.modules.project.shared.entities.Annotation;
import es.udc.fic.corpuslab.modules.project.shared.entities.DatasetItem;
import es.udc.fic.corpuslab.modules.project.shared.entities.Guideline;
import es.udc.fic.corpuslab.modules.project.shared.entities.Label;
import es.udc.fic.corpuslab.modules.project.shared.entities.Project;
import es.udc.fic.corpuslab.modules.project.shared.repositories.AnnotationRepository;
import es.udc.fic.corpuslab.modules.project.shared.repositories.DatasetItemRepository;
import es.udc.fic.corpuslab.modules.project.shared.repositories.ProjectParticipantRepository;
import es.udc.fic.corpuslab.modules.project.shared.repositories.ProjectRepository;
import es.udc.fic.corpuslab.modules.researchgroup.entities.ResearchGroup;
import es.udc.fic.corpuslab.modules.researchgroup.enums.ResearchGroupMemberRole;
import es.udc.fic.corpuslab.modules.researchgroup.fixtures.ResearchGroupMemberTestBuilder;
import es.udc.fic.corpuslab.modules.researchgroup.fixtures.ResearchGroupTestBuilder;
import es.udc.fic.corpuslab.modules.researchgroup.repositories.ResearchGroupInvitationRepository;
import es.udc.fic.corpuslab.modules.researchgroup.repositories.ResearchGroupMemberRepository;
import es.udc.fic.corpuslab.modules.researchgroup.repositories.ResearchGroupRepository;
import java.util.Map;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoSpyBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ResearchGroupDeleteIntegrationTest extends AbstractIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @MockitoSpyBean
    private ResearchGroupRepository researchGroupRepository;

    @Autowired
    private ResearchGroupMemberRepository memberRepository;

    @Autowired
    private ResearchGroupInvitationRepository invitationRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private AnnotationRepository annotationRepository;

    @Autowired
    private DatasetItemRepository datasetItemRepository;

    @Autowired
    private ProjectParticipantRepository projectParticipantRepository;

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private final ObjectMapper objectMapper = JsonMapper.builder().findAndAddModules().build();

    @BeforeEach
    void cleanData() {
        notificationRepository.deleteAll();
        invitationRepository.deleteAll();
        memberRepository.deleteAll();
        datasetItemRepository.deleteAll();
        projectParticipantRepository.deleteAll();
        projectRepository.deleteAll();
        researchGroupRepository.deleteAll();
        userRepository.deleteAll();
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

    @Test
    void shouldDeleteGroupWhenRequesterIsOwner() throws Exception {
        User owner = UserTestBuilder.validUser()
                .withEmail("owner.delete@example.com")
                .withPasswordHash(passwordEncoder.encode("strong-password"))
                .build();
        owner = userRepository.save(owner);

        ResearchGroup group = researchGroupRepository.save(ResearchGroupTestBuilder.validGroup().build());

        memberRepository.save(ResearchGroupMemberTestBuilder.validMember()
                .withUser(owner)
                .withResearchGroup(group)
                .withRole(ResearchGroupMemberRole.OWNER)
                .build());

        String session = loginAs("owner.delete@example.com");

        mockMvc.perform(delete("/api/research-groups/" + group.getId())
                .header("Authorization", "Bearer " + session))
                .andExpect(status().isNoContent());

        assertThat(researchGroupRepository.existsById(group.getId())).isFalse();
    }

    @Test
    void shouldReturnForbiddenWhenRequesterIsNotOwner() throws Exception {
        User admin = UserTestBuilder.validUser()
                .withEmail("admin.delete@example.com")
                .withPasswordHash(passwordEncoder.encode("strong-password"))
                .build();
        admin = userRepository.save(admin);

        ResearchGroup group = researchGroupRepository.save(ResearchGroupTestBuilder.validGroup().build());

        memberRepository.save(ResearchGroupMemberTestBuilder.validMember()
                .withUser(admin)
                .withResearchGroup(group)
                .withRole(ResearchGroupMemberRole.ADMIN)
                .build());

        String session = loginAs("admin.delete@example.com");

        mockMvc.perform(delete("/api/research-groups/" + group.getId())
                .header("Authorization", "Bearer " + session))
                .andExpect(status().isForbidden());

        assertThat(researchGroupRepository.existsById(group.getId())).isTrue();
    }

    @Test
    void shouldReturnNotFoundWhenGroupDoesNotExist() throws Exception {
        User owner = UserTestBuilder.validUser()
                .withEmail("owner.notfound@example.com")
                .withPasswordHash(passwordEncoder.encode("strong-password"))
                .build();
        userRepository.save(owner);

        String session = loginAs("owner.notfound@example.com");

        mockMvc.perform(delete("/api/research-groups/999999")
                .header("Authorization", "Bearer " + session))
                .andExpect(status().isNotFound());
    }

    @Test
    void shouldDeleteMembersAndProjectsWhenGroupIsDeleted() throws Exception {
        User owner = UserTestBuilder.validUser()
                .withEmail("owner.cascade@example.com")
                .withPasswordHash(passwordEncoder.encode("strong-password"))
                .build();
        owner = userRepository.save(owner);

        ResearchGroup group = researchGroupRepository.save(ResearchGroupTestBuilder.validGroup().build());

        memberRepository.save(ResearchGroupMemberTestBuilder.validMember()
                .withUser(owner)
                .withResearchGroup(group)
                .withRole(ResearchGroupMemberRole.OWNER)
                .build());

        Project project = new Project();
        project.setName("Project to delete");
        project.setResearchGroup(group);
        project = projectRepository.save(project);

        String session = loginAs("owner.cascade@example.com");

        mockMvc.perform(delete("/api/research-groups/" + group.getId())
                .header("Authorization", "Bearer " + session))
                .andExpect(status().isNoContent());

        assertThat(researchGroupRepository.existsById(group.getId())).isFalse();
        assertThat(memberRepository.findByResearchGroupId(group.getId())).isEmpty();
        assertThat(projectRepository.findByResearchGroupId(group.getId())).isEmpty();
    }

    @Test
    void shouldDeleteEveryProjectResourceWhenGroupIsDeleted() throws Exception {
        ResearchGroup group = createGroupWithPopulatedProject("owner.populated@example.com");
        String session = loginAs("owner.populated@example.com");

        mockMvc.perform(delete("/api/research-groups/" + group.getId())
                .header("Authorization", "Bearer " + session))
                .andExpect(status().isNoContent());

        assertThat(researchGroupRepository.count()).isZero();
        assertThat(memberRepository.count()).isZero();
        assertThat(projectRepository.count()).isZero();
        assertThat(projectParticipantRepository.count()).isZero();
        assertThat(datasetItemRepository.count()).isZero();
        assertThat(annotationRepository.count()).isZero();
        assertThat(notificationRepository.count()).isZero();
    }

    @Test
    void shouldKeepEverythingWhenGroupDeletionFails() throws Exception {
        ResearchGroup group = createGroupWithPopulatedProject("owner.rollback@example.com");
        String session = loginAs("owner.rollback@example.com");
        doThrow(new IllegalStateException("Simulated failure")).when(researchGroupRepository).delete(any());

        mockMvc.perform(delete("/api/research-groups/" + group.getId())
                .header("Authorization", "Bearer " + session))
                .andExpect(status().isInternalServerError());

        assertThat(researchGroupRepository.count()).isEqualTo(1);
        assertThat(memberRepository.count()).isEqualTo(1);
        assertThat(projectRepository.count()).isEqualTo(1);
        assertThat(projectParticipantRepository.count()).isEqualTo(1);
        assertThat(datasetItemRepository.count()).isEqualTo(1);
        assertThat(annotationRepository.count()).isEqualTo(1);
        assertThat(notificationRepository.count()).isEqualTo(1);
    }

    @Test
    void shouldRemoveMemberFromGroupProjectsWhenMemberIsRemoved() throws Exception {
        ResearchGroup group = createGroupWithPopulatedProject("owner.member@example.com");
        User member = userRepository.save(UserTestBuilder.validUser().withEmail("member@example.com").build());
        memberRepository.save(ResearchGroupMemberTestBuilder.validMember()
                .withUser(member)
                .withResearchGroup(group)
                .build());
        Project project = projectRepository.findByResearchGroupId(group.getId()).getFirst();
        projectParticipantRepository.save(ProjectParticipantTestBuilder.validParticipant()
                .withUser(member)
                .withProject(project)
                .build());
        String session = loginAs("owner.member@example.com");

        mockMvc.perform(post("/api/research-groups/" + group.getId() + "/members/" + member.getId() + "/remove")
                .header("Authorization", "Bearer " + session))
                .andExpect(status().is2xxSuccessful());

        assertThat(projectParticipantRepository.findByProjectIdAndUserId(project.getId(), member.getId())).isEmpty();
        assertThat(projectParticipantRepository.count()).isEqualTo(1);
    }

    private ResearchGroup createGroupWithPopulatedProject(String ownerEmail) {
        User owner = userRepository.save(UserTestBuilder.validUser()
                .withEmail(ownerEmail)
                .withPasswordHash(passwordEncoder.encode("strong-password"))
                .build());
        ResearchGroup group = researchGroupRepository.save(ResearchGroupTestBuilder.validGroup().build());
        memberRepository.save(ResearchGroupMemberTestBuilder.validMember()
                .withUser(owner)
                .withResearchGroup(group)
                .withRole(ResearchGroupMemberRole.OWNER)
                .build());

        Project project = ProjectTestBuilder.validProject().withResearchGroup(group).build();
        Label label = new Label();
        label.setProject(project);
        label.setName("Positive");
        project.getLabels().add(label);
        Guideline guideline = new Guideline();
        guideline.setProject(project);
        guideline.setContent("How to annotate");
        project.setGuideline(guideline);
        project = projectRepository.save(project);

        projectParticipantRepository.save(ProjectParticipantTestBuilder.validParticipant()
                .withUser(owner)
                .withProject(project)
                .build());

        DatasetItem item = new DatasetItem();
        item.setProject(project);
        item.setItemIndex(0);
        item.setContent(Map.of("text", "Sample"));
        item = datasetItemRepository.save(item);

        Annotation annotation = new Annotation();
        annotation.setDatasetItem(item);
        annotation.setUser(owner);
        annotation.setStepIndex(0);
        annotation.setPayload(Map.of("label", "Positive"));
        annotationRepository.save(annotation);

        Notification notification = new Notification();
        notification.setRecipientUser(owner);
        notification.setType(NotificationType.PROJECT_PARTICIPANT_ASSIGNED);
        notification.setResearchGroupId(group.getId());
        notification.setResearchGroupName(group.getName());
        notification.setProjectId(project.getId());
        notification.setProjectName(project.getName());
        notificationRepository.save(notification);

        return group;
    }
}
