package es.udc.fic.corpuslab.modules.project.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.json.JsonMapper;
import java.time.Duration;
import java.util.Set;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import es.udc.fic.corpuslab.AbstractIntegrationTest;
import es.udc.fic.corpuslab.modules.auth.entities.User;
import es.udc.fic.corpuslab.modules.auth.fixtures.UserLoginRequestTestBuilder;
import es.udc.fic.corpuslab.modules.auth.fixtures.UserTestBuilder;
import es.udc.fic.corpuslab.modules.auth.repositories.UserRepository;
import es.udc.fic.corpuslab.modules.notification.repositories.NotificationRepository;
import es.udc.fic.corpuslab.modules.project.dataset.ProjectDatasetUploadStatusStore;
import es.udc.fic.corpuslab.modules.project.dataset.dtos.ProjectDatasetUploadEventDto;
import es.udc.fic.corpuslab.modules.project.shared.entities.Project;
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

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ProjectDatasetUploadIntegrationTest extends AbstractIntegrationTest {

        @Autowired
        private MockMvc mockMvc;

        @Autowired
        private UserRepository userRepository;

        @Autowired
        private ResearchGroupRepository researchGroupRepository;

        @Autowired
        private ResearchGroupMemberRepository memberRepository;

        @Autowired
        private ResearchGroupInvitationRepository invitationRepository;

        @Autowired
        private NotificationRepository notificationRepository;

        @Autowired
        private ProjectRepository projectRepository;

        @Autowired
        private DatasetItemRepository datasetItemRepository;

        @Autowired
        private ProjectParticipantRepository projectParticipantRepository;

        @Autowired
        private PasswordEncoder passwordEncoder;

        @Autowired
        private ProjectDatasetUploadStatusStore uploadStatusStore;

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

        private void createUser(String email) {
                User user = UserTestBuilder.validUser()
                                .withEmail(email)
                                .withPasswordHash(passwordEncoder.encode("strong-password"))
                                .build();
                userRepository.save(user);
        }

        private String loginAs(String email) throws Exception {
                MvcResult result = mockMvc.perform(post("/api/auth/login")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(
                                                UserLoginRequestTestBuilder.validRequest().withEmail(email).build())))
                                .andExpect(status().isOk())
                                .andReturn();

                return objectMapper.readTree(result.getResponse().getContentAsString()).get("token").asText();
        }

        @Test
        void shouldUploadDatasetFilesWhenRequesterIsOwner() throws Exception {
                createUser("owner.dataset@example.com");
                User owner = userRepository.findByEmailIgnoreCase("owner.dataset@example.com").orElseThrow();

                ResearchGroup group = researchGroupRepository.save(ResearchGroupTestBuilder.validGroup().build());
                memberRepository.save(ResearchGroupMemberTestBuilder.validMember()
                                .withUser(owner)
                                .withResearchGroup(group)
                                .withRole(ResearchGroupMemberRole.OWNER)
                                .build());

                Project project = new Project();
                project.setResearchGroup(group);
                project.setName("Dataset Project");
                project.setDescription("For dataset upload");
                project = projectRepository.save(project);

                String session = loginAs("owner.dataset@example.com");

                MockMultipartFile txt1 = new MockMultipartFile(
                                "files",
                                "notes.txt",
                                MediaType.TEXT_PLAIN_VALUE,
                                "hello dataset".getBytes());

                MockMultipartFile txt2 = new MockMultipartFile(
                                "files",
                                "items.txt",
                                MediaType.TEXT_PLAIN_VALUE,
                                "more data".getBytes());

                MvcResult upload = mockMvc.perform(multipart(
                                "/api/research-groups/{groupId}/projects/{projectId}/dataset", group.getId(),
                                project.getId())
                                .file(txt1)
                                .file(txt2)
                                .header("Authorization", "Bearer " + session))
                                .andExpect(status().isAccepted())
                                .andExpect(jsonPath("$.jobId").isNotEmpty())
                                .andReturn();

                // The import runs in the background. Without waiting for it, it could deadlock with the
                // truncation of the tables for the next test.
                String jobId = objectMapper.readTree(upload.getResponse().getContentAsString()).get("jobId").asText();
                assertThat(waitForUploadToFinish(jobId).status()).isEqualTo("COMPLETED");
                assertThat(datasetItemRepository.findByProjectIdOrderByItemIndexAsc(project.getId()))
                                .extracting(item -> item.getContent().get("fileName"))
                                .containsExactly("notes.txt", "items.txt");
        }

        private ProjectDatasetUploadEventDto waitForUploadToFinish(String jobId) {
                return await().atMost(Duration.ofSeconds(20))
                                .until(() -> uploadStatusStore.findEvent(jobId).orElseThrow(),
                                                event -> Set.of("COMPLETED", "FAILED").contains(event.status()));
        }

        @Test
        void shouldReturnForbiddenWhenRequesterIsAnnotator() throws Exception {
                createUser("annotator.dataset@example.com");
                User annotator = userRepository.findByEmailIgnoreCase("annotator.dataset@example.com").orElseThrow();

                ResearchGroup group = researchGroupRepository.save(ResearchGroupTestBuilder.validGroup().build());
                memberRepository.save(ResearchGroupMemberTestBuilder.validMember()
                                .withUser(annotator)
                                .withResearchGroup(group)
                                .withRole(ResearchGroupMemberRole.ANNOTATOR)
                                .build());

                Project project = new Project();
                project.setResearchGroup(group);
                project.setName("Dataset Project");
                project = projectRepository.save(project);

                String session = loginAs("annotator.dataset@example.com");

                MockMultipartFile txt = new MockMultipartFile(
                                "files",
                                "notes.txt",
                                MediaType.TEXT_PLAIN_VALUE,
                                "hello dataset".getBytes());

                mockMvc.perform(multipart("/api/research-groups/{groupId}/projects/{projectId}/dataset", group.getId(),
                                project.getId())
                                .file(txt)
                                .header("Authorization", "Bearer " + session))
                                .andExpect(status().isForbidden());
        }

        @Test
        void shouldReturnBadRequestWhenNoFilesAreProvided() throws Exception {
                createUser("owner.empty@example.com");
                User owner = userRepository.findByEmailIgnoreCase("owner.empty@example.com").orElseThrow();

                ResearchGroup group = researchGroupRepository.save(ResearchGroupTestBuilder.validGroup().build());
                memberRepository.save(ResearchGroupMemberTestBuilder.validMember()
                                .withUser(owner)
                                .withResearchGroup(group)
                                .withRole(ResearchGroupMemberRole.OWNER)
                                .build());

                Project project = new Project();
                project.setResearchGroup(group);
                project.setName("Dataset Project");
                project = projectRepository.save(project);

                String session = loginAs("owner.empty@example.com");

                mockMvc.perform(multipart("/api/research-groups/{groupId}/projects/{projectId}/dataset", group.getId(),
                                project.getId())
                                .header("Authorization", "Bearer " + session))
                                .andExpect(status().isBadRequest());
        }

        @Test
        void shouldOpenDatasetUploadEventsForJobOwner() throws Exception {
                createUser("owner.events@example.com");
                User owner = userRepository.findByEmailIgnoreCase("owner.events@example.com").orElseThrow();

                ResearchGroup group = researchGroupRepository.save(ResearchGroupTestBuilder.validGroup().build());
                memberRepository.save(ResearchGroupMemberTestBuilder.validMember()
                                .withUser(owner)
                                .withResearchGroup(group)
                                .withRole(ResearchGroupMemberRole.OWNER)
                                .build());

                Project project = new Project();
                project.setResearchGroup(group);
                project.setName("Dataset Events Project");
                project = projectRepository.save(project);

                String jobId = "job-" + UUID.randomUUID();
                uploadStatusStore.save(
                                new ProjectDatasetUploadEventDto(jobId, "COMPLETED", 100, "done", null),
                                owner.getEmail(),
                                project.getId());

                String session = loginAs("owner.events@example.com");

                mockMvc.perform(get(
                                "/api/projects/{projectId}/dataset/upload-events/{jobId}", project.getId(), jobId)
                                .header("Authorization", "Bearer " + session))
                                .andExpect(status().isOk())
                                .andExpect(request().asyncStarted())
                                .andReturn();
        }

        @Test
        void shouldReturnForbiddenWhenOpeningDatasetUploadEventsForForeignJob() throws Exception {
                createUser("owner.events.foreign@example.com");
                User owner = userRepository.findByEmailIgnoreCase("owner.events.foreign@example.com").orElseThrow();

                createUser("other.events.foreign@example.com");

                ResearchGroup group = researchGroupRepository.save(ResearchGroupTestBuilder.validGroup().build());
                memberRepository.save(ResearchGroupMemberTestBuilder.validMember()
                                .withUser(owner)
                                .withResearchGroup(group)
                                .withRole(ResearchGroupMemberRole.OWNER)
                                .build());

                Project project = new Project();
                project.setResearchGroup(group);
                project.setName("Dataset Foreign Events Project");
                project = projectRepository.save(project);

                String jobId = "job-" + UUID.randomUUID();
                uploadStatusStore.save(
                                new ProjectDatasetUploadEventDto(jobId, "RUNNING", 50, "processing", null),
                                owner.getEmail(),
                                project.getId());

                String session = loginAs("other.events.foreign@example.com");

                mockMvc.perform(get("/api/projects/{projectId}/dataset/upload-events/{jobId}", project.getId(), jobId)
                                .header("Authorization", "Bearer " + session))
                                .andExpect(status().isForbidden());
        }

        @Test
        void shouldReturnUnauthorizedWhenOpeningDatasetUploadEventsWithoutSession() throws Exception {
                mockMvc.perform(get("/api/projects/{projectId}/dataset/upload-events/{jobId}", 1L, "job-no-auth"))
                                .andExpect(status().isUnauthorized());
        }
}
