"use client";

import { useCallback, useRef, useState } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  BackgroundVariant,
  ReactFlowProvider,
  useReactFlow,
} from '@xyflow/react';
import { UserButton, useUser, SignInButton } from "@clerk/nextjs";
import { Plus, Image as ImageIcon, FileText, Video, Scissors, Cpu, Bot, History, Undo2, Redo2, Save, Download } from "lucide-react";
import { useWorkflowStore } from '../store/workflowStore';
import { nodeTypes } from '../components/FlowNodes';

// Inner component wrapped in ReactFlowProvider for DND hook access
function FlowCanvas() {
  const { isSignedIn } = useUser();
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition } = useReactFlow();

  const nodes = useWorkflowStore(s => s.nodes);
  const edges = useWorkflowStore(s => s.edges);
  const onNodesChange = useWorkflowStore(s => s.onNodesChange);
  const onEdgesChange = useWorkflowStore(s => s.onEdgesChange);
  const onConnect = useWorkflowStore(s => s.onConnect);
  const addNode = useWorkflowStore(s => s.addNode);

  // Undo / Redo functionality
  const { undo, redo } = useWorkflowStore.temporal.getState();

  // Sidebar visibility state
  const [leftVisible, setLeftVisible] = useState(true);
  const [rightVisible, setRightVisible] = useState(true);

  const handleSave = async () => {
    try {
      await fetch('/api/workflow', {
        method: 'POST',
        body: JSON.stringify({ nodes, edges, name: "Exported Workflow" })
      });
      alert('Workflow saved!');
    } catch (e) {
      alert('Save failed');
    }
  };

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ nodes, edges }));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", "nextflow.json");
    dlAnchorElem.click();
  };

  const onDragOver = useCallback((event: any) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: any) => {
      event.preventDefault();
      const type = event.dataTransfer.getData('application/reactflow');
      if (typeof type === 'undefined' || !type) return;

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      addNode({
        id: `${type}-${Date.now()}`,
        type,
        position,
        data: { label: `${type} node` },
      });
    },
    [screenToFlowPosition, addNode],
  );

  return (
    <div className="flex h-screen w-full bg-[#111111] text-gray-200 overflow-hidden relative">
      
      {/* LEFT SIDEBAR (Tools) */}
      <div className={`border-r border-[#333] bg-[#1a1a1a] flex flex-col p-4 z-20 transition-all duration-500 ease-in-out ${leftVisible ? 'w-64 opacity-100 translate-x-0' : 'w-0 p-0 opacity-0 -translate-x-full border-none'}`}>
        <div className="flex items-center space-x-3 mb-8 overflow-hidden">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(37,99,235,0.5)]">
            <Bot size={20} className="text-white" />
          </div>
          <h1 className="text-xl font-bold text-white whitespace-nowrap">NextFlow</h1>
        </div>

        <div className="space-y-2 flex-grow overflow-y-auto pr-2 custom-scrollbar overflow-x-hidden">
          <p className="text-xs uppercase text-gray-500 font-semibold mb-4 whitespace-nowrap">Nodes Library</p>
          
          <ToolButton type="textNode" icon={<FileText size={18} />} label="Text Node" />
          <ToolButton type="imageUploadNode" icon={<ImageIcon size={18} />} label="Upload Image" />
          <ToolButton type="videoUploadNode" icon={<Video size={18} />} label="Upload Video" />
          <ToolButton type="llmNode" icon={<Cpu size={18} />} label="Run Any LLM" />
          <ToolButton type="cropImageNode" icon={<Scissors size={18} />} label="Crop Image" />
          <ToolButton type="extractFrameNode" icon={<Video size={18} />} label="Extract Frame" />
        </div>

        <div className="mt-auto pt-4 border-t border-[#333] overflow-hidden">
          {isSignedIn ? (
            <div className="flex items-center space-x-3 whitespace-nowrap">
              <UserButton appearance={{ elements: { userButtonAvatarBox: "w-8 h-8 rounded-full border border-gray-600 shadow-md" } }} />
              <span className="text-sm text-gray-300 font-medium">My Account</span>
            </div>
          ) : (
            <SignInButton mode="modal">
              <button className="w-full py-2 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white rounded-md text-sm font-medium transition-all shadow-[0_0_10px_rgba(37,99,235,0.3)] whitespace-nowrap">
                Sign In
              </button>
            </SignInButton>
          )}
        </div>
      </div>

      {/* LEFT SIDEBAR TOGGLE */}
      <button 
        onClick={() => setLeftVisible(!leftVisible)}
        className={`absolute top-1/2 -translate-y-1/2 z-30 w-5 h-12 bg-[#1a1a1a] border border-[#333] flex items-center justify-center rounded-r-lg hover:bg-[#333] transition-all duration-300 outline-none`}
        style={{ left: leftVisible ? '256px' : '0px' }}
      >
        <span className={`transition-transform duration-300 ${leftVisible ? 'rotate-180' : ''}`}>▶</span>
      </button>

      {/* CANVAS AREA */}
      <div className="flex-1 relative" ref={reactFlowWrapper}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          onDrop={onDrop}
          onDragOver={onDragOver}
          fitView
          proOptions={{ hideAttribution: true }}
          className="bg-black"
        >
          <Background color="#333" gap={16} variant={BackgroundVariant.Dots} />
          <Controls className="bg-[#1a1a1a] border-[#333] fill-gray-400" />
          <MiniMap nodeColor="#8b5cf6" maskColor="rgba(0,0,0,0.7)" style={{ backgroundColor: '#1a1a1a' }} />
        </ReactFlow>

        <div className="absolute top-4 left-10 flex gap-2 z-10 transition-all duration-300">
          <button className="flex items-center gap-2 px-4 py-2 bg-white text-black rounded-full text-sm font-medium shadow-lg hover:bg-gray-100 transition-colors">
            New Workflow <Plus size={16} />
          </button>
          <button onClick={() => undo()} className="flex items-center justify-center w-9 h-9 bg-[#1a1a1a] border border-[#333] text-gray-300 rounded-full shadow-lg hover:bg-gray-800 transition-colors" title="Undo">
            <Undo2 size={16} />
          </button>
          <button onClick={() => redo()} className="flex items-center justify-center w-9 h-9 bg-[#1a1a1a] border border-[#333] text-gray-300 rounded-full shadow-lg hover:bg-gray-800 transition-colors" title="Redo">
            <Redo2 size={16} />
          </button>
          
          <div className="w-px h-6 bg-[#333] self-center mx-1"></div>
          
          <button onClick={handleSave} className="flex items-center justify-center w-9 h-9 bg-[#1a1a1a] border border-[#333] text-gray-300 rounded-full shadow-lg hover:bg-green-900 hover:text-green-400 transition-colors" title="Save to Database">
            <Save size={16} />
          </button>
          <button onClick={handleExport} className="flex items-center justify-center w-9 h-9 bg-[#1a1a1a] border border-[#333] text-gray-300 rounded-full shadow-lg hover:bg-blue-900 hover:text-blue-400 transition-colors" title="Export JSON">
            <Download size={16} />
          </button>
        </div>
      </div>

      {/* RIGHT SIDEBAR TOGGLE */}
      <button 
        onClick={() => setRightVisible(!rightVisible)}
        className={`absolute top-1/2 -translate-y-1/2 z-30 w-5 h-12 bg-[#1a1a1a] border border-[#333] flex items-center justify-center rounded-l-lg hover:bg-[#333] transition-all duration-300 outline-none`}
        style={{ right: rightVisible ? '288px' : '0px' }}
      >
        <span className={`transition-transform duration-300 ${rightVisible ? '' : 'rotate-180'}`}>▶</span>
      </button>

      {/* RIGHT SIDEBAR (History) */}
      <div className={`border-l border-[#333] bg-[#1a1a1a] flex flex-col z-20 transition-all duration-500 ease-in-out ${rightVisible ? 'w-72 opacity-100 translate-x-0' : 'w-0 p-0 opacity-0 translate-x-full border-none'}`}>
        <div className="p-4 border-b border-[#333] overflow-hidden whitespace-nowrap">
          <h2 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
            <History size={16} /> Workflow History
          </h2>
        </div>
        <div className="flex-1 p-4 flex items-center justify-center text-gray-500 text-sm italic overflow-hidden whitespace-nowrap">
          No previous runs.
        </div>
      </div>
    </div>
  );
}

// Wrapper for the entire layout
export default function NextFlowCanvas() {
  return (
    <ReactFlowProvider>
      <FlowCanvas />
    </ReactFlowProvider>
  );
}

// Draggable Tool Button
function ToolButton({ type, icon, label }: { type: string, icon: React.ReactNode, label: string }) {
  const onDragStart = (event: React.DragEvent) => {
    event.dataTransfer.setData('application/reactflow', type);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <button 
      onDragStart={onDragStart}
      draggable
      className="w-full flex items-center gap-3 p-2 hover:bg-[#252525] rounded-md transition-colors text-left group cursor-grab active:cursor-grabbing"
      title={label}
    >
      <div className="text-yellow-500 group-hover:text-yellow-400 group-hover:scale-110 transition-all">
        {icon}
      </div>
      <span className="text-sm text-gray-300 font-medium hidden md:block">{label}</span>
    </button>
  );
}
