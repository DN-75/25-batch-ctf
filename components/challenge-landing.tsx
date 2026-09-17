"use client";

import React from "react";
import Link from "next/link";

export default function ChallengeLanding() {
  return (
    <div className="min-h-screen w-full bg-black text-[#d1d5db] font-mono p-3 sm:p-5 text-xs sm:text-sm leading-relaxed selection:bg-zinc-800 selection:text-emerald-400">
      
      {/* Real Terminal Prompt */}
      <div className="text-zinc-500">
        user@m-society-node-01:~# ./m-society-protocol.sh --target=shift-pvt-ltd
      </div>

      {/* ASCII ART: M-SOCIETY (Flush left, real terminal style) */}
      <pre className="text-emerald-400 text-[8px] sm:text-[10px] md:text-xs leading-none py-2 overflow-x-auto select-all">
{`███╗   ███╗              ███████╗     ██████╗      ██████╗    ██╗    ███████╗    ████████╗    ██╗   ██╗
████╗ ████║              ██╔════╝    ██╔═══██╗    ██╔════╝    ██║    ██╔════╝    ╚══██╔══╝    ╚██╗ ██╔╝
██╔████╔██║    █████╗    ███████╗    ██║   ██║    ██║         ██║    █████╗         ██║        ╚████╔╝ 
██║╚██╔╝██║    ╚════╝    ╚════██║    ██║   ██║    ██║         ██║    ██╔══╝         ██║         ╚██╔╝  
██║ ╚═╝ ██║              ███████║    ╚██████╔╝    ╚██████╗    ██║    ███████╗       ██║          ██║   
╚═╝     ╚═╝              ╚══════╝     ╚═════╝      ╚═════╝    ╚═╝    ╚══════╝       ╚═╝          ╚═╝   

[ RELAY: US-EAST-04 // TARGET: SHIFT PVT LTD // STATUS: ONLINE ]`}
      </pre>

      {/* Terminal Connection Log */}
      <div className="space-y-0.5 text-zinc-400">
        <div>[14:06:01] [INIT] Initializing encrypted socket stream to node 192.168.1.104... OK</div>
        <div>[14:06:02] [AUTH] Operative handshake accepted: operative_session... OK</div>
        <div>[14:06:03] [CHAN] Secure channel established. Terminal feed open.</div>
      </div>

      <div className="border-t border-zinc-900 my-2.5"></div>

      {/* Terminal Chat Transmission from M-Lead */}
      <div className="space-y-2.5">
        <p>
          <span className="text-emerald-400 font-bold">&lt;D4vy_J0n3$&gt;</span> Operative, connection confirmed. M-Society secure channel is active.
        </p>

        <p>
          <span className="text-emerald-400 font-bold">&lt;D4vy_J0n3$&gt;</span> Target tonight is <span className="text-white font-semibold">SHIFT PVT LTD</span>. We need root access to their employee console to extract their internal master token.
        </p>

        <p>
          <span className="text-emerald-400 font-bold">&lt;D4vy_J0n3$&gt;</span> Their authentication gateway is active. Our signal team intercepted a private WhatsApp transmission between two Shift employees.
        </p>

        <p>
          <span className="text-emerald-400 font-bold">&lt;D4vy_J0n3$&gt;</span> Download the raw intercept file below and analyze the intelligence:
        </p>

        {/* Download Link for WhatsApp Image */}
        <div className="pl-4 py-1">
          [ATTACHMENT]:{" "}
          <a
            href="/whatsapp_chat_20260908_024313_via_10015_io.jpg"
            download="leaked_whatsapp_chat.jpg"
            className="text-cyan-400 hover:text-cyan-300 underline underline-offset-2 cursor-pointer font-semibold"
          >
            [download: leaked_whatsapp_chat.jpg]
          </a>
          <span className="text-zinc-500 ml-2">(Click to download the raw intercept file)</span>
        </div>

        <p>
          <span className="text-emerald-400 font-bold">&lt;D4vy_J0n3$&gt;</span> Once you obtain valid credentials, access the Shift employee portal gateway below:
        </p>

        {/* Link Type Thing for Login Page */}
        <div className="pl-4 py-1">
          [GATEWAY]:{" "}
          <Link
            href="/login"
            className="text-emerald-400 hover:text-emerald-300 underline underline-offset-2 cursor-pointer font-bold"
          >
            [link: access shift login page -&gt; /login]
          </Link>
          <span className="text-zinc-500 ml-2">(SHIFT PVT LTD Internal Portal Gateway)</span>
        </div>

        <p>
          <span className="text-emerald-400 font-bold">&lt;D4vy_J0n3$&gt;</span> Route all payload execution through our relay. Leave zero logs on their gateway. Good hunting.
        </p>
      </div>

      <div className="border-t border-zinc-900 mt-4 pt-3 text-zinc-500">
        user@m-society-node-01:~# <span className="inline-block w-2 h-3.5 bg-emerald-400 animate-pulse align-middle ml-1"></span>
      </div>

    </div>
  );
}
