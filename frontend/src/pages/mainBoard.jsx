import { useEffect } from "react";
import Board from "../components/Board/index";
import Toolbar from "../components/Toolbar";
import Toolbox from "../components/Toolbox/Toolbox";
import BoardProvider from "../store/BoardProvider";
import ToolboxProvider from "../store/ToolboxProvider";
import { useParams, useNavigate } from "react-router-dom";

import { toast, Toaster } from "react-hot-toast";
function MainBoard() {
  const { canvasId } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      navigate("/login");
    }
  }, [token, navigate]);

  useEffect(() => {
    if (canvasId) {
      toast("Automatic saving is enabled.", { icon: "💾", position: "top-right" });
    }
  }, [canvasId]);

  if (!token) return null;

  return (
    <ToolboxProvider>
      <Toaster />
      <BoardProvider canvasId={canvasId} token={token}>
        <Toolbar />
        <Toolbox />
        <Board />
      </BoardProvider>
    </ToolboxProvider>
  );
}

export default MainBoard;

