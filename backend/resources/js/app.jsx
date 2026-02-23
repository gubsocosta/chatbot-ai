import React from 'react';
import {createRoot} from 'react-dom/client';
import '../css/app.css';
import Chat from './components/Chat';

console.log('app.jsx carregado'); // debug

const el = document.getElementById('react-root');
console.log('elemento react-root encontrado?', !!el);

if (el) {
    const root = createRoot(el);
    root.render(
        <React.StrictMode>
            <Chat/>
        </React.StrictMode>
    );
}
