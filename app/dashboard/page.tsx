"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function Dashboard() {
  const [task, setTask] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [todos, setTodos] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const router = useRouter()

  useEffect(() => {
    const checkUser = async () => {
        const {data: {session} } = await supabase.auth.getSession();
        if(!session) {
            router.push("/login")
        }else {
            fetchTodos();
        }
    }
    checkUser()
  }, [])


  const fetchTodos = async () => {
    const {data} = await supabase.from("todos").select("*").order("created_at" , {ascending : false})
    if(data) setTodos(data)
  }

  const addTodo = async (e : any) => {
    e.preventDefault()
    setLoading(true);

    try {
        const {data: {user}} = await supabase.auth.getUser();
        if(!user) return;
        
        let imageUrl = "";

        if(image){
            const fileExt = image.name.split(".").pop();
            const fileName = `${Math.random()}.${fileExt}`
            const filePath = `${user.id}/${fileName}`
            
            const {error : uploadError} = await supabase.storage
                .from("todo-images")
                .upload(filePath, image) 

            if(uploadError) throw uploadError;

            const {data : urlData} = supabase.storage.from("todo-images").getPublicUrl(filePath);
            imageUrl = urlData.publicUrl;
        }

        const {error: insertError} = await supabase.from("todos").insert([
            {task, image_url: imageUrl, user_id: user.id}
        ]);

        if(insertError) throw insertError;

        setTask("");
        setImage(null);
        fetchTodos()
        alert("Başarıyla Todonuz Eklendi!")
    } catch(err: any) {
        alert(err.message);
    } finally{
        setLoading(false)
    }
  } 

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Görevlerim</h1>
        <button 
          onClick={() => supabase.auth.signOut().then(() => router.push("/login"))}
          className="text-red-500 underline"
        >
          Çıkış Yap
        </button>
      </div>

      <form onSubmit={addTodo} className="bg-white p-6 rounded-lg shadow-md mb-8 flex flex-col gap-4">
        <input 
          type="text" 
          placeholder="Ne yapacaksın?" 
          value={task}
          onChange={(e) => setTask(e.target.value)}
          className="border p-2 rounded text-black"
          required
        />
        <input 
          type="file" 
          accept="image/*"
          onChange={(e) => setImage(e.target.files?.[0] || null)}
          className="text-sm text-gray-500"
        />
        <button 
          disabled={loading}
          className="bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading ? "Ekleniyor..." : "Ekle"}
        </button>
      </form>

      <div className="grid gap-4">
        {todos.map((todo) => (
          <div key={todo.id} className="border p-4 rounded flex items-center justify-between bg-white shadow-sm">
            <div className="flex items-center gap-4">
              {todo.image_url && (
                <img src={todo.image_url} alt="todo" className="w-12 h-12 object-cover rounded" />
              )}
              <span className="text-black">{todo.task}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}