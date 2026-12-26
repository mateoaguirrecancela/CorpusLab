package es.udc.fic.corpuslab.modules.project.researchgroup;

import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.verify;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InOrder;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import es.udc.fic.corpuslab.modules.project.participant.ProjectParticipantService;
import es.udc.fic.corpuslab.modules.project.shared.repositories.AnnotationRepository;
import es.udc.fic.corpuslab.modules.project.shared.repositories.DatasetItemRepository;
import es.udc.fic.corpuslab.modules.project.shared.repositories.GuidelineRepository;
import es.udc.fic.corpuslab.modules.project.shared.repositories.LabelRepository;
import es.udc.fic.corpuslab.modules.project.shared.repositories.ProjectParticipantRepository;
import es.udc.fic.corpuslab.modules.project.shared.repositories.ProjectRepository;
import es.udc.fic.corpuslab.modules.researchgroup.api.events.ResearchGroupDeletionStarted;
import es.udc.fic.corpuslab.modules.researchgroup.api.events.ResearchGroupMemberRemoved;

@ExtendWith(MockitoExtension.class)
class ResearchGroupEventListenerTest {

    @Mock private ProjectRepository projectRepository;
    @Mock private ProjectParticipantRepository projectParticipantRepository;
    @Mock private DatasetItemRepository datasetItemRepository;
    @Mock private AnnotationRepository annotationRepository;
    @Mock private LabelRepository labelRepository;
    @Mock private GuidelineRepository guidelineRepository;
    @Mock private ProjectParticipantService projectParticipantService;

    @InjectMocks private ResearchGroupEventListener listener;

    @Test
    void deleteProjectsShouldDeleteDependentRowsBeforeTheProjects() {
        listener.deleteProjects(new ResearchGroupDeletionStarted(7L));

        InOrder inOrder = inOrder(annotationRepository, datasetItemRepository, projectParticipantRepository,
                labelRepository, guidelineRepository, projectRepository);
        inOrder.verify(annotationRepository).deleteByResearchGroupId(7L);
        inOrder.verify(datasetItemRepository).deleteByProjectResearchGroupId(7L);
        inOrder.verify(projectParticipantRepository).deleteByProjectResearchGroupId(7L);
        inOrder.verify(labelRepository).deleteByProjectResearchGroupId(7L);
        inOrder.verify(guidelineRepository).deleteByProjectResearchGroupId(7L);
        inOrder.verify(projectRepository).deleteByResearchGroupId(7L);
    }

    @Test
    void removeParticipantShouldDelegateToParticipantService() {
        listener.removeParticipant(new ResearchGroupMemberRemoved(7L, 3L));

        verify(projectParticipantService).removeParticipantFromAllGroupProjects(7L, 3L);
    }
}
