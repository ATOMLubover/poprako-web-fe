import type { ComicAsgnInfo } from "../types/comic";
import RoleTag from "@/features/user/components/RoleTag";
import type { UserRole } from "@/utils/user";
import cn from "classnames";

type Props = {
  assignments: ComicAsgnInfo[];
};

/**
 * 任务分配列表组件
 * 按角色分组展示分配的成员
 */
export default function AssignmentList({ assignments }: Props) {
  // 按角色分组
  const roleGroups: Record<UserRole, string[]> = {
    admin: [],
    translator: [],
    proofreader: [],
    typesetter: [],
    redrawer: [],
    reviewer: [],
    uploader: [],
  };

  assignments.forEach((asgn) => {
    if (
      asgn.isTranslator &&
      !roleGroups.translator.includes(asgn.assigneeNickname)
    ) {
      roleGroups.translator.push(asgn.assigneeNickname);
    }
    if (
      asgn.isProofreader &&
      !roleGroups.proofreader.includes(asgn.assigneeNickname)
    ) {
      roleGroups.proofreader.push(asgn.assigneeNickname);
    }
    if (
      asgn.isTypesetter &&
      !roleGroups.typesetter.includes(asgn.assigneeNickname)
    ) {
      roleGroups.typesetter.push(asgn.assigneeNickname);
    }
    if (
      asgn.isRedrawer &&
      !roleGroups.redrawer.includes(asgn.assigneeNickname)
    ) {
      roleGroups.redrawer.push(asgn.assigneeNickname);
    }
    if (
      asgn.isReviewer &&
      !roleGroups.reviewer.includes(asgn.assigneeNickname)
    ) {
      roleGroups.reviewer.push(asgn.assigneeNickname);
    }
  });

  const roles: UserRole[] = [
    "translator",
    "proofreader",
    "typesetter",
    "redrawer",
    "reviewer",
  ];

  return (
    <div className="flex flex-col gap-2">
      {roles.map((role) => {
        const members = roleGroups[role];
        if (members.length === 0) return null;

        return (
          <div key={role} className="flex items-center gap-2">
            <RoleTag role={role} />
            <div className="flex flex-wrap gap-1.5">
              {members.map((nickname) => (
                <span
                  key={nickname}
                  className={cn(
                    "rounded-md bg-gray-100 px-2 py-0.5",
                    "text-sm text-gray-700",
                  )}
                >
                  {nickname}
                </span>
              ))}
            </div>
          </div>
        );
      })}
      {assignments.length === 0 && (
        <span className="text-sm text-gray-400">暂无分配</span>
      )}
    </div>
  );
}
