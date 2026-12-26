package es.udc.fic.corpuslab.modules.project.dataset;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.web.multipart.MultipartFile;

import es.udc.fic.corpuslab.AbstractIntegrationTest;
import es.udc.fic.corpuslab.modules.auth.entities.User;
import es.udc.fic.corpuslab.modules.auth.repositories.UserRepository;
import es.udc.fic.corpuslab.modules.auth.fixtures.UserTestBuilder;
import es.udc.fic.corpuslab.modules.project.dataset.dtos.UploadProjectDatasetResponseDto;
import es.udc.fic.corpuslab.modules.project.shared.entities.Project;
import es.udc.fic.corpuslab.modules.project.shared.repositories.DatasetItemRepository;
import es.udc.fic.corpuslab.modules.project.shared.repositories.ProjectRepository;
import es.udc.fic.corpuslab.modules.project.fixtures.ProjectTestBuilder;
import es.udc.fic.corpuslab.modules.researchgroup.entities.ResearchGroup;
import es.udc.fic.corpuslab.modules.researchgroup.enums.ResearchGroupMemberRole;
import es.udc.fic.corpuslab.modules.researchgroup.repositories.ResearchGroupMemberRepository;
import es.udc.fic.corpuslab.modules.researchgroup.repositories.ResearchGroupRepository;
import es.udc.fic.corpuslab.modules.researchgroup.fixtures.ResearchGroupMemberTestBuilder;
import es.udc.fic.corpuslab.modules.researchgroup.fixtures.ResearchGroupTestBuilder;

@SpringBootTest
@ActiveProfiles("test")
class ProjectDatasetUploadIdempotencyIntegrationTest extends AbstractIntegrationTest {

    private static final String OWNER_EMAIL = "owner.upload@example.com";
    private static final List<MultipartFile> FILES = List.of(
            new MockMultipartFile("files", "first.txt", "text/plain", "first".getBytes()),
            new MockMultipartFile("files", "second.txt", "text/plain", "second".getBytes()));

    @Autowired private ProjectDatasetItemService projectDatasetItemService;
    @Autowired private UserRepository userRepository;
    @Autowired private ResearchGroupRepository researchGroupRepository;
    @Autowired private ResearchGroupMemberRepository memberRepository;
    @Autowired private ProjectRepository projectRepository;
    @Autowired private DatasetItemRepository datasetItemRepository;

    private ResearchGroup group;
    private Project project;

    @BeforeEach
    void setUp() {
        User owner = userRepository.save(UserTestBuilder.validUser().withEmail(OWNER_EMAIL).build());
        group = researchGroupRepository.save(ResearchGroupTestBuilder.validGroup().build());
        memberRepository.save(ResearchGroupMemberTestBuilder.validMember()
                .withUser(owner)
                .withResearchGroup(group)
                .withRole(ResearchGroupMemberRole.OWNER)
                .build());
        Project draft = ProjectTestBuilder.validProject().withResearchGroup(group).build();
        draft.setSetupCompleted(false);
        project = projectRepository.save(draft);
    }

    @Test
    void shouldNotDuplicateItemsWhenTheSameJobIsDeliveredTwice() {
        UploadProjectDatasetResponseDto first = upload("job-1");

        UploadProjectDatasetResponseDto second = upload("job-1");

        assertThat(datasetItemRepository.countByProjectId(project.getId())).isEqualTo(2);
        assertThat(second.uploadedItems()).isEqualTo(2);
        assertThat(second.items()).extracting("id").isEqualTo(first.items().stream().map(i -> i.id()).toList());
    }

    @Test
    void shouldReportSuccessWhenTheSetupWasCompletedBeforeTheRedelivery() {
        upload("job-1");
        project.setSetupCompleted(true);
        projectRepository.save(project);

        assertThat(upload("job-1").uploadedItems()).isEqualTo(2);
    }

    @Test
    void shouldAppendItemsWhenJobsAreDifferent() {
        upload("job-1");
        upload("job-2");

        assertThat(datasetItemRepository.countByProjectId(project.getId())).isEqualTo(4);
    }

    private UploadProjectDatasetResponseDto upload(String jobId) {
        return projectDatasetItemService.uploadDataset(jobId, OWNER_EMAIL, group.getId(), project.getId(), FILES);
    }
}
