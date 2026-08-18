from __future__ import annotations


class TechnologyMetadata:
    def __init__(self, name: str, framework_version: str, application_version: str) -> None:
        self.name = name
        self.frameworkVersion = framework_version
        self.applicationVersion = application_version

    def to_dict(self) -> dict:
        return {
            "name": self.name,
            "frameworkVersion": self.frameworkVersion,
            "applicationVersion": self.applicationVersion,
        }
