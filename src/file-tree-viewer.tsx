import { ChevronDownIcon, ChevronRightIcon, FileIcon, FolderIcon, FolderOpenIcon } from "lucide-react";
import { useState, useEffect } from "react";
import type { INode } from "./types/file-types";

interface FileTreeNodeProps {
  node: INode;
  depth: number;
  isExpanded: boolean;
  onToggle: (nodeId: string) => void;
  expandedNodes: Set<string>;
  allNodes: Map<string, INode>;
}

function FileTreeNode({ node, depth, isExpanded, onToggle, expandedNodes, allNodes }: FileTreeNodeProps) {
  const [children, setChildren] = useState<INode[]>([]);

  useEffect(() => {
    if (node.type === "directory") {
      const childNodes: INode[] = [];
      for (const childId of node.children) {
        const childNode = allNodes.get(childId);
        if (childNode) {
          childNodes.push(childNode);
        }
      }
      setChildren(childNodes);
    }
  }, [node, allNodes]);

  const handleToggle = () => {
    if (node.type === "directory") {
      onToggle(node.id);
    }
  };

  const paddingLeft = `${depth * 1.5 + 0.5}rem`;

  return (
    <div>
      <div
        className="flex items-center gap-1.5 py-1 px-3 cursor-pointer select-none"
        style={{ paddingLeft }}
        onClick={handleToggle}
      >
        {node.type === "directory" ? (
          <>
            {isExpanded ? (
              <ChevronDownIcon />
            ) : (
              <ChevronRightIcon />
            )}
            {isExpanded ? (
              <FolderOpenIcon />
            ) : (
              <FolderIcon />
            )}
          </>
        ) : (
          <>
            <div className=""></div>
            <FileIcon className="" />
          </>
        )}
        <span className="">{node.name}</span>
      </div>

      {node.type === "directory" && isExpanded && (
        <div>
          {children.map((child) => (
            <FileTreeNode
              key={child.id}
              node={child}
              depth={depth + 1}
              isExpanded={expandedNodes.has(child.id)}
              onToggle={onToggle}
              expandedNodes={expandedNodes}
              allNodes={allNodes}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function FileTreeViewer() {
  const [rootNode, setRootNode] = useState<INode | null>(null);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(["root"]));
  const [allNodes, setAllNodes] = useState<Map<string, INode>>(new Map());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadAllNodes();
  }, []);

  const loadAllNodes = async () => {
    try {
      // Import the getAllNodes function
      const { getAllNodes } = await import("./api/file-operations");
      const nodes = await getAllNodes();
      setAllNodes(nodes);
      
      const root = nodes.get("root");
      setRootNode(root || null);
    } catch (error) {
      console.error("Error loading nodes:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggle = (nodeId: string) => {
    setExpandedNodes(prev => {
      const newSet = new Set(prev);
      if (newSet.has(nodeId)) {
        newSet.delete(nodeId);
      } else {
        newSet.add(nodeId);
      }
      return newSet;
    });
  };

  if (isLoading) {
    return (
      <>
      <p>loading</p>
      </>
    );
  }

  return (
    <div className="bg-white">
      <div className=" p-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FolderIcon className="h-5 w-5" />
            <h2 className="">Files</h2>
          </div>
          <div className="flex items-center gap-1">
            <button className="p-1">
              <svg className="" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
              </svg>
            </button>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <select className="px-2 ">
            <option>main</option>
          </select>
          <p>+</p>
          
        </div>

        <div className="mt-2">
          <div className="relative">
            <input
              type="text"
              placeholder="Go to file"
              className="border-gray-2 border"
            />
          </div>
        </div>
      </div>

      <div className="max-h-96 overflow-y-auto">
        {rootNode && (
          <FileTreeNode
            node={rootNode}
            depth={0}
            isExpanded={expandedNodes.has(rootNode.id)}
            onToggle={handleToggle}
            expandedNodes={expandedNodes}
            allNodes={allNodes}
          />
        )}
      </div>
    </div>
  );
}
