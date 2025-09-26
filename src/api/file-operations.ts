import type { INode, Directory, File } from "../types/file-types";

const DATA: Map<string, INode> = new Map([
  [
    "root",
    {
      id: "root",
      type: "directory",
      name: "src",
      children: ["index.tsx", "components", "types"],
    },
  ],
  [
    "index.tsx",
    {
      id: "index.tsx",
      type: "file",
      name: "index.tsx",
    },
  ],
  [
    "components",
    {
      id: "components",
      type: "directory",
      name: "components",
      children: ["button.tsx"],
    },
  ],
  [
    "button.tsx",
    {
      id: "button.tsx",
      type: "file",
      name: "button.tsx",
    },
  ],
  [
    "types",
    {
      id: "types",
      type: "directory",
      name: "types",
      children: ["file-types.tsx", "other-types.tsx"],
    },
  ],
  [
    "file-types.tsx",
    {
      id: "file-types.tsx",
      type: "file",
      name: "file-types.tsx",
    },
  ],
  [
    "other-types.tsx",
    {
      id: "other-types.tsx",
      type: "file",
      name: "other-types.tsx",
    },
  ],
]);

export async function readINode(id: string = "root"): Promise<INode | null> {
  return DATA.get(id) || null;
}

export async function searchFiles(query: string): Promise<Array<INode & { path: string }>> {
  const results: Array<INode & { path: string }> = [];
  const visited = new Set<string>();

  const searchRecursive = (nodeId: string, currentPath: string) => {
    if (visited.has(nodeId)) return;
    visited.add(nodeId);

    const node = DATA.get(nodeId);
    if (!node) return;

    const fullPath = currentPath ? `${currentPath}/${node.name}` : node.name;

    if (node.name.toLowerCase().includes(query.toLowerCase())) {
      results.push({ ...node, path: fullPath });
    }

    if (node.type === "directory") {
      for (const childId of node.children) {
        searchRecursive(childId, fullPath);
      }
    }
  };

  searchRecursive("root", "");
  return results;
}

export async function createFile(
  parentId: string,
  fileName: string,
  fileExtension: string = ".txt"
): Promise<File> {
  const parent = DATA.get(parentId);
  if (!parent || parent.type !== "directory") {
    throw new Error("Parent directory not found");
  }

  const fullFileName = fileName.endsWith(fileExtension) ? fileName : fileName + fileExtension;
  const fileId = `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  const newFile: File = {
    id: fileId,
    type: "file",
    name: fullFileName
  };

  DATA.set(fileId, newFile);
  parent.children.push(fileId);

  return newFile;
}

export async function createDirectory(parentId: string, dirName: string): Promise<Directory> {
  const parent = DATA.get(parentId);
  if (!parent || parent.type !== "directory") {
    throw new Error("Parent directory not found");
  }

  const dirId = `dir_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  const newDirectory: Directory = {
    id: dirId,
    type: "directory",
    name: dirName,
    children: []
  };

  DATA.set(dirId, newDirectory);
  parent.children.push(dirId);

  return newDirectory;
}

export async function renameNode(nodeId: string, newName: string): Promise<INode> {
  const node = DATA.get(nodeId);
  if (!node) {
    throw new Error("Node not found");
  }

  node.name = newName;
  return node;
}

export async function deleteNode(nodeId: string): Promise<boolean> {
  const node = DATA.get(nodeId);
  if (!node) {
    return false;
  }

  if (node.type === "directory") {
    for (const childId of node.children) {
      await deleteNode(childId);
    }
  }

  for (const [, parentNode] of DATA.entries()) {
    if (parentNode.type === "directory" && parentNode.children.includes(nodeId)) {
      const index = parentNode.children.indexOf(nodeId);
      parentNode.children.splice(index, 1);
      break;
    }
  }

  DATA.delete(nodeId);
  return true;
}

export async function getAllNodes(): Promise<Map<string, INode>> {
  return new Map(DATA);
}

export async function resetFileSystem(): Promise<void> {
  DATA.clear();
  
  const initialData = [
    [
      "root",
      {
        id: "root",
        type: "directory",
        name: "src",
        children: ["index.tsx", "components", "types"],
      },
    ],
    [
      "index.tsx",
      {
        id: "index.tsx",
        type: "file",
        name: "index.tsx",
      },
    ],
    [
      "components",
      {
        id: "components",
        type: "directory",
        name: "components",
        children: ["button.tsx"],
      },
    ],
    [
      "button.tsx",
      {
        id: "button.tsx",
        type: "file",
        name: "button.tsx",
      },
    ],
    [
      "types",
      {
        id: "types",
        type: "directory",
        name: "types",
        children: ["file-types.tsx", "other-types.tsx"],
      },
    ],
    [
      "file-types.tsx",
      {
        id: "file-types.tsx",
        type: "file",
        name: "file-types.tsx",
      },
    ],
    [
      "other-types.tsx",
      {
        id: "other-types.tsx",
        type: "file",
        name: "other-types.tsx",
      },
    ],
  ] as const;

  for (const [id, nodeData] of initialData) {
    const node: INode = nodeData.type === "directory" 
      ? {
          id: nodeData.id,
          type: "directory",
          name: nodeData.name,
          children: [...nodeData.children]
        }
      : {
          id: nodeData.id,
          type: "file", 
          name: nodeData.name
        };
    DATA.set(id, node);
  }
}
