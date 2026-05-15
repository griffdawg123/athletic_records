from sqlalchemy import Column, Integer, String, Float, ForeignKey, Boolean
from sqlalchemy.orm import declarative_base, relationship

Base = declarative_base()


class Organization(Base):
    __tablename__ = "organizations"
    id = Column(Integer, primary_key=True)
    name = Column(String, nullable=False)
    icon = Column(String, nullable=True)

    competitions = relationship("Competition", back_populates="organization")
    competitors = relationship("Competitor", back_populates="organization")


class CompetitionType(Base):
    __tablename__ = "competition_types"
    id = Column(Integer, primary_key=True)
    name = Column(String, nullable=False)

    event_templates = relationship("EventTemplate", back_populates="competition_type")


class EventTemplate(Base):
    __tablename__ = "event_templates"
    id = Column(Integer, primary_key=True)
    competition_type_id = Column(Integer, ForeignKey("competition_types.id"), nullable=False)
    name = Column(String, nullable=False)
    score_type = Column(String, nullable=False)
    scoring_method = Column(String, nullable=False)
    max_attempts = Column(Integer, nullable=False)
    unit = Column(String, nullable=True)

    competition_type = relationship("CompetitionType", back_populates="event_templates")


class Competition(Base):
    __tablename__ = "competitions"
    id = Column(Integer, primary_key=True)
    org_id = Column(Integer, ForeignKey("organizations.id"), nullable=False)
    name = Column(String, nullable=False)

    organization = relationship("Organization", back_populates="competitions")
    event_configs = relationship("EventConfig", back_populates="competition")
    instances = relationship("CompetitionInstance", back_populates="competition")


class EventConfig(Base):
    __tablename__ = "event_configs"
    id = Column(Integer, primary_key=True)
    competition_id = Column(Integer, ForeignKey("competitions.id"), nullable=False)
    name = Column(String, nullable=False)
    score_type = Column(String, nullable=False)
    scoring_method = Column(String, nullable=False)
    max_attempts = Column(Integer, nullable=False)
    sort_order = Column(Integer, nullable=False)
    unit = Column(String, nullable=True)

    competition = relationship("Competition", back_populates="event_configs")


class CompetitionInstance(Base):
    __tablename__ = "competition_instances"
    id = Column(Integer, primary_key=True)
    competition_id = Column(Integer, ForeignKey("competitions.id"), nullable=False)
    year = Column(Integer, nullable=False)
    status = Column(String, nullable=False)

    competition = relationship("Competition", back_populates="instances")
    event_instances = relationship("EventInstance", back_populates="competition_instance")


class EventInstance(Base):
    __tablename__ = "event_instances"
    id = Column(Integer, primary_key=True)
    competition_instance_id = Column(Integer, ForeignKey("competition_instances.id"), nullable=False)
    event_config_id = Column(Integer, ForeignKey("event_configs.id"), nullable=False)
    heat = Column(String, nullable=True)
    year_group = Column(String, nullable=True)
    gender = Column(String, nullable=True)
    is_closed = Column(Boolean, default=False)

    competition_instance = relationship("CompetitionInstance", back_populates="event_instances")
    event_config = relationship("EventConfig")
    results = relationship("Result", back_populates="event_instance")


class Competitor(Base):
    __tablename__ = "competitors"
    id = Column(Integer, primary_key=True)
    org_id = Column(Integer, ForeignKey("organizations.id"), nullable=False)
    first_name = Column(String, nullable=False)
    last_name = Column(String, nullable=False)
    birth_year = Column(Integer, nullable=True)
    gender = Column(String, nullable=True)

    organization = relationship("Organization", back_populates="competitors")
    results = relationship("Result", back_populates="competitor")


class Result(Base):
    __tablename__ = "results"
    id = Column(Integer, primary_key=True)
    event_instance_id = Column(Integer, ForeignKey("event_instances.id"), nullable=False)
    competitor_id = Column(Integer, ForeignKey("competitors.id"), nullable=False)
    attempt_number = Column(Integer, nullable=False)
    value = Column(Float, nullable=False)

    event_instance = relationship("EventInstance", back_populates="results")
    competitor = relationship("Competitor", back_populates="results")
