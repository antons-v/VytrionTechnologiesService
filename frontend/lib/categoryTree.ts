// Shared helpers for the (unlimited-depth) category tree. The API returns a
// flat list of categories with an optional `parentId`; the UI builds the tree
// from it (admin, /products sidebar, header mega-menu).

export interface FlatCategory {
  id: string;
  name: string;
  nameEs?: string | null; // Spanish display name; falls back to `name`
  parentId?: string | null;
  createdAt?: string;
  _count?: { products?: number };
  // Home page "Our <category>" row controls.
  showOnHome?: boolean;
  homePosition?: number;
}

export interface CategoryNode extends FlatCategory {
  children: CategoryNode[];
  depth: number;
}

// Build root nodes (parentId == null/unknown) with nested children.
// Orphans (parent missing) are treated as roots so nothing disappears.
export function buildCategoryTree(flat: FlatCategory[]): CategoryNode[] {
  const byId = new Map<string, CategoryNode>();
  flat.forEach((c) => byId.set(c.id, { ...c, children: [], depth: 0 }));

  const roots: CategoryNode[] = [];
  byId.forEach((node) => {
    const parent = node.parentId ? byId.get(node.parentId) : undefined;
    if (parent) parent.children.push(node);
    else roots.push(node);
  });

  // Assign depth + sort each level alphabetically.
  const walk = (nodes: CategoryNode[], depth: number) => {
    nodes.sort((a, b) => a.name.localeCompare(b.name));
    nodes.forEach((n) => {
      n.depth = depth;
      walk(n.children, depth + 1);
    });
  };
  walk(roots, 0);

  return roots;
}

// All category names in a branch (the node itself + every descendant). Used to
// filter products by a category *and* everything under it.
export function collectBranchNames(node: CategoryNode): string[] {
  const names: string[] = [node.name];
  node.children.forEach((c) => names.push(...collectBranchNames(c)));
  return names;
}

// Find a node by id anywhere in the tree.
export function findNode(nodes: CategoryNode[], id: string): CategoryNode | null {
  for (const n of nodes) {
    if (n.id === id) return n;
    const found = findNode(n.children, id);
    if (found) return found;
  }
  return null;
}
