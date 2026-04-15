import React, { useState } from 'react';
import { Handle, Position } from '@xyflow/react';
import { FileText, Image as ImageIcon, Video, Cpu, Scissors, Loader2, Play, Plus } from 'lucide-react';
import { useWorkflowStore } from '../store/workflowStore';
import Uppy from '@uppy/core';
import Transloadit from '@uppy/transloadit';

// Base Wrapper for all nodes styling
const NodeWrapper = ({ title, icon, children, className = '' }: any) => (
  <div className={`w-72 bg-[#1a1a1a] rounded-xl border border-[#333] shadow-lg overflow-hidden flex flex-col ${className}`}>
    <div className="bg-[#222] px-3 py-2 flex items-center gap-2 border-b border-[#333]">
      <div className="text-purple-500">{icon}</div>
      <span className="text-sm font-semibold text-gray-200">{title}</span>
    </div>
    <div className="p-3 text-gray-300 text-sm flex flex-col gap-2">
      {children}
    </div>
  </div>
);

export const TextNode = ({ id, data }: any) => {
  const updateNodeData = useWorkflowStore(s => s.updateNodeData);
  return (
    <NodeWrapper title="Text Input" icon={<FileText size={16} />}>
      <textarea 
        className="w-full bg-black border border-[#444] rounded p-2 min-h-[80px] focus:outline-none focus:border-purple-500 text-white placeholder-gray-500" 
        placeholder="Enter text here..." 
        value={data.text || ''}
        onChange={(e) => updateNodeData(id, { text: e.target.value })}
      />
      <Handle type="source" position={Position.Right} className="!bg-purple-500 !w-3 !h-3" />
    </NodeWrapper>
  );
};

export const ImageUploadNode = ({ id, data }: any) => {
  const updateNodeData = useWorkflowStore(s => s.updateNodeData);
  const [isUploading, setIsUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);

    const uppy = new Uppy().use(Transloadit, {
      assemblyOptions: async () => {
        const res = await fetch('/api/transloadit');
        return await res.json();
      },
      waitForEncoding: true
    });
    
    uppy.addFile({ name: file.name, type: file.type, data: file });
    uppy.on('transloadit:complete', (assembly: any) => {
      console.log('Transloadit Image Assembly Complete:', assembly);
      // Search all results for any step that produced an SSL URL (handles optimized_image or encoded_video)
      const allResults = Object.values(assembly.results).flat() as any[];
      const url = allResults.find(r => r.ssl_url)?.ssl_url || '';
      
      if (url) {
        updateNodeData(id, { url });
      } else {
        alert("Upload successful but no image URL was returned. Check your template steps.");
      }
      setIsUploading(false);
    });
    uppy.on('error', (error) => {
      console.error('Uppy Error:', error);
      alert('Upload failed: ' + error.message);
      setIsUploading(false);
    });
    uppy.upload();
  };

  return (
    <NodeWrapper title="Upload Image" icon={<ImageIcon size={16} />}>
      {data.url ? (
        <div className="relative group">
          <img src={data.url} alt="Uploaded" className="w-full h-32 object-cover rounded-lg border border-[#444]" />
          <button 
            onClick={() => updateNodeData(id, { url: null })}
            className="absolute top-2 right-2 bg-red-600 hover:bg-red-500 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
            title="Remove Image"
          >
            <Plus size={14} className="rotate-45" />
          </button>
        </div>
      ) : (
        <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-[#444] rounded-lg bg-black hover:border-purple-500 cursor-pointer transition-colors relative">
          <input type="file" accept="image/*" className="hidden" onChange={handleUpload} disabled={isUploading} />
          {isUploading ? <Loader2 size={24} className="text-purple-500 mb-2 animate-spin" /> : <ImageIcon size={24} className="text-gray-500 mb-2" />}
          <span className="text-xs text-gray-400">{isUploading ? 'Uploading...' : 'Click to upload'}</span>
        </label>
      )}
      <Handle type="source" position={Position.Right} className="!bg-purple-500 !w-3 !h-3" />
    </NodeWrapper>
  );
};

export const VideoUploadNode = ({ id, data }: any) => {
  const updateNodeData = useWorkflowStore(s => s.updateNodeData);
  const [isUploading, setIsUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);

    const uppy = new Uppy().use(Transloadit, {
      assemblyOptions: async () => {
        const res = await fetch('/api/transloadit');
        return await res.json();
      },
      waitForEncoding: true
    });
    
    uppy.addFile({ name: file.name, type: file.type, data: file });
    uppy.on('transloadit:complete', (assembly: any) => {
      console.log('Transloadit Video Assembly Complete:', assembly);
      // Search all results for any step that produced an SSL URL
      const allResults = Object.values(assembly.results).flat() as any[];
      const url = allResults.find(r => r.ssl_url)?.ssl_url || '';

      if (url) {
        updateNodeData(id, { url });
      } else {
        alert("Upload successful but no video URL was returned. Please ensure your template has an encoding step.");
      }
      setIsUploading(false);
    });
    uppy.on('error', (error) => {
      console.error('Uppy Error:', error);
      alert('Upload failed: ' + error.message);
      setIsUploading(false);
    });
    uppy.upload();
  };

  return (
    <NodeWrapper title="Upload Video" icon={<Video size={16} />}>
      {data.url ? (
        <div className="relative group">
          <video src={data.url} controls className="w-full h-32 object-cover rounded-lg border border-[#444]" />
          <button 
            onClick={() => updateNodeData(id, { url: null })}
            className="absolute top-2 right-2 bg-red-600 hover:bg-red-500 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg z-10"
            title="Remove Video"
          >
            <Plus size={14} className="rotate-45" />
          </button>
        </div>
      ) : (
        <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-[#444] rounded-lg bg-black hover:border-purple-500 cursor-pointer transition-colors">
          <input type="file" accept="video/*" className="hidden" onChange={handleUpload} disabled={isUploading} />
          {isUploading ? <Loader2 size={24} className="text-purple-500 mb-2 animate-spin" /> : <Video size={24} className="text-gray-500 mb-2" />}
          <span className="text-xs text-gray-400">{isUploading ? 'Uploading...' : 'Upload Video File'}</span>
        </label>
      )}
      <Handle type="source" position={Position.Right} className="!bg-purple-500 !w-3 !h-3" />
    </NodeWrapper>
  );
};

export const CropImageNode = ({ id, data }: any) => {
  const updateNodeData = useWorkflowStore(s => s.updateNodeData);
  return (
    <NodeWrapper title="Crop Image" icon={<Scissors size={16} />}>
      <Handle type="target" position={Position.Left} className="!bg-purple-500 !w-3 !h-3" />
      <div className="flex gap-2">
        <input type="number" placeholder="X" className="w-1/2 bg-black border border-[#444] rounded p-1 text-xs" value={data.x || ''} onChange={e => updateNodeData(id, {x: e.target.value})}/>
        <input type="number" placeholder="Y" className="w-1/2 bg-black border border-[#444] rounded p-1 text-xs" value={data.y || ''} onChange={e => updateNodeData(id, {y: e.target.value})}/>
      </div>
      <div className="flex gap-2">
        <input type="number" placeholder="Width" className="w-1/2 bg-black border border-[#444] rounded p-1 text-xs" value={data.w || ''} onChange={e => updateNodeData(id, {w: e.target.value})}/>
        <input type="number" placeholder="Height" className="w-1/2 bg-black border border-[#444] rounded p-1 text-xs" value={data.h || ''} onChange={e => updateNodeData(id, {h: e.target.value})}/>
      </div>
      <Handle type="source" position={Position.Right} className="!bg-purple-500 !w-3 !h-3" />
    </NodeWrapper>
  );
};

export const ExtractFrameNode = ({ id, data }: any) => {
  const updateNodeData = useWorkflowStore(s => s.updateNodeData);
  return (
    <NodeWrapper title="Extract Frame" icon={<Video size={16} />}>
      <Handle type="target" position={Position.Left} className="!bg-purple-500 !w-3 !h-3" />
      <input type="text" placeholder="Timestamp (e.g. 50%)" className="w-full bg-black border border-[#444] rounded p-1 text-xs" value={data.timestamp || ''} onChange={e => updateNodeData(id, {timestamp: e.target.value})}/>
      <Handle type="source" position={Position.Right} className="!bg-purple-500 !w-3 !h-3" />
    </NodeWrapper>
  );
};

export const LLMNode = ({ id, data }: any) => {
  const updateNodeData = useWorkflowStore(s => s.updateNodeData);
  const nodes = useWorkflowStore(s => s.nodes);
  const edges = useWorkflowStore(s => s.edges);
  const [isExecuting, setIsExecuting] = useState(false);

  const handleExecute = async () => {
    setIsExecuting(true);
    updateNodeData(id, { result: null });
    
    // Grab upstream connections
    const incomingEdges = edges.filter(e => e.target === id);
    const contextNodes = incomingEdges.map(e => nodes.find(n => n.id === e.source)).filter(Boolean);
    
    let textPayload = data.systemPrompt || '';
    let imagePayload = null;
    let videoPayload = null;

    contextNodes.forEach(node => {
      if (node?.data.text) textPayload += '\nAdditional Context: ' + node.data.text;
      if (node?.type === 'imageUploadNode' && node?.data.url) imagePayload = node.data.url;
      if (node?.type === 'videoUploadNode' && node?.data.url) videoPayload = node.data.url;
    });

    try {
      const res = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskName: "llm-node-task",
          payload: { prompt: textPayload, imageUrl: imagePayload, videoUrl: videoPayload }
        })
      });
      const output = await res.json();
      
      const sourceTag = output.source ? `\n\n— Analysis via ${output.source}` : '';
      updateNodeData(id, { result: (output.error || output.result || output.id || "Execution complete!") + sourceTag });
    } catch (e: any) {
      updateNodeData(id, { result: "⚠️ Quota Exhausted: All available AI models are currently at capacity. Please wait 60 seconds." });
    }
    setIsExecuting(false);
  };

  return (
    <NodeWrapper title="Gemini 3 Flash (Next-Gen AI)" icon={<Cpu size={16} />} className="border-t-4 !border-t-transparent bg-gradient-to-r from-red-500 via-yellow-500 to-blue-500 p-[1px]">
      <div className="bg-[#1a1a1a] rounded-[10px] p-3">
        <Handle type="target" position={Position.Left} className="!bg-blue-500 !w-3 !h-3" />
        <div className="flex flex-col gap-2">
          <label className="text-xs text-gray-500 font-medium">Agentic System Prompt</label>
          <textarea 
            className="w-full bg-black border border-[#333] rounded p-2 min-h-[50px] text-xs transition-all focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-none shadow-inner" 
            placeholder="Define the soul of this agent..."
            value={data.systemPrompt || ''}
            onChange={(e) => updateNodeData(id, { systemPrompt: e.target.value })}
          />
          
          <button 
            onClick={handleExecute}
            disabled={isExecuting}
            className="mt-2 w-full flex items-center justify-center gap-2 bg-gradient-to-r from-red-600 via-orange-600 to-blue-600 hover:scale-[1.02] text-white rounded-lg py-2 text-xs font-bold transition-all disabled:opacity-50 shadow-lg shadow-red-500/20 active:scale-[0.98]"
          >
            {isExecuting ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} fill="currentColor" />}
            {isExecuting ? 'Gemini 3 Thinking...' : 'Engage Gemini 3 Flash'}
          </button>

          <label className="text-xs text-gray-500 mt-2 font-medium">Multimodal AI Response</label>
          <div className="p-3 rounded-lg bg-black/50 border border-[#333] italic text-xs text-red-100 min-h-[60px] whitespace-pre-wrap leading-relaxed shadow-inner border-l-2 border-l-red-500">
            {data.result || "Awaiting Gemini 3 intelligence..."}
          </div>
        </div>
        <Handle type="source" position={Position.Right} className="!bg-red-500 !w-3 !h-3" />
      </div>
    </NodeWrapper>
  );
};

export const nodeTypes = {
  textNode: TextNode,
  imageUploadNode: ImageUploadNode,
  videoUploadNode: VideoUploadNode,
  cropImageNode: CropImageNode,
  extractFrameNode: ExtractFrameNode,
  llmNode: LLMNode,
};
