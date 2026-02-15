"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Skill } from "@prisma/client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, X } from "lucide-react";
import { toast } from "sonner";

interface SkillsManagerProps {
  skills: Skill[];
  profileId?: string;
}

export function SkillsManager({ skills, profileId }: SkillsManagerProps) {
  const router = useRouter();
  const [isAdding, setIsAdding] = useState(false);
  const [newSkill, setNewSkill] = useState({ name: "", level: "INTERMEDIATE" });

  const handleAddSkill = async () => {
    if (!newSkill.name.trim()) {
      toast("Validation error", {
        description: "Skill name is required",
      });
      return;
    }

    try {
      const updatedSkills = [...skills, newSkill];

      const response = await fetch("/api/candidate/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skills: updatedSkills }),
      });

      if (!response.ok) {
        throw new Error("Failed to add skill");
      }

      toast("Skill added!", {
        description: "Your skill has been added successfully.",
      });

      setNewSkill({ name: "", level: "INTERMEDIATE" });
      setIsAdding(false);
      router.refresh();
    } catch (error: any) {
      toast("Failed to add skill", {
        description: error.message,
      });
    }
  };

  const handleRemoveSkill = async (skillName: string) => {
    try {
      const updatedSkills = skills.filter((s) => s.name !== skillName);

      const response = await fetch("/api/candidate/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skills: updatedSkills }),
      });

      if (!response.ok) {
        throw new Error("Failed to remove skill");
      }

      toast("Skill removed", {
        description: "The skill has been removed from your profile.",
      });

      router.refresh();
    } catch (error: any) {
      toast("Failed to remove skill", {
        description: error.message,
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Skills</CardTitle>
        <CardDescription>
          Add and manage your professional skills
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {skills.map((skill) => (
            <Badge
              key={skill.id}
              variant="secondary"
              className="text-sm px-3 py-1"
            >
              {skill.name}
              {skill.level && (
                <span className="ml-1 text-xs opacity-70">
                  ({skill.level.toLowerCase()})
                </span>
              )}
              <button
                onClick={() => handleRemoveSkill(skill.name)}
                className="ml-2 hover:text-destructive"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>

        {isAdding ? (
          <div className="border rounded-lg p-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="skillName">Skill Name</Label>
                <Input
                  id="skillName"
                  placeholder="e.g., React, Python, Project Management"
                  value={newSkill.name}
                  onChange={(e) =>
                    setNewSkill({ ...newSkill, name: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="skillLevel">Proficiency Level</Label>
                <Select
                  value={newSkill.level}
                  onValueChange={(value) =>
                    setNewSkill({ ...newSkill, level: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="BEGINNER">Beginner</SelectItem>
                    <SelectItem value="INTERMEDIATE">Intermediate</SelectItem>
                    <SelectItem value="ADVANCED">Advanced</SelectItem>
                    <SelectItem value="EXPERT">Expert</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsAdding(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddSkill}>Add Skill</Button>
            </div>
          </div>
        ) : (
          <Button variant="outline" onClick={() => setIsAdding(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Skill
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
