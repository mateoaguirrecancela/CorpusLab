package es.udc.fic.corpuslab.modules.project.shared.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import es.udc.fic.corpuslab.modules.project.shared.entities.Guideline;

public interface GuidelineRepository extends JpaRepository<Guideline, Long> {

    @Modifying
    @Query("""
            delete from Guideline g
            where g.project.researchGroup.id = :researchGroupId
            """)
    int deleteByProjectResearchGroupId(@Param("researchGroupId") Long researchGroupId);
}
