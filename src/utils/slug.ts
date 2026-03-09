export function toSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function toBranchName(taskId: number, title: string): string {
  const slug = toSlug(title);
  if (slug === '') {
    return `feature/task-${taskId}`;
  }
  return `feature/task-${taskId}-${slug}`;
}
