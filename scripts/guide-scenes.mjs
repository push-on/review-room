// Silent, reproducible lessons. All names, notes and paths below are fictional.
export const guideIcons = 'folder-open move scaling rotate-cw grip-horizontal ratio zoom-in grid-3x3 contrast ruler hand panel-left panel-top pin pin-off circle-question-mark search layout-grid list image audio-lines gallery-horizontal trash-2 trash archive-restore hard-drive shield-check settings play pause volume-2 minus plus repeat maximize captions file-text download languages mic check-check send reply paperclip list-filter circle-x circle-check x arrow-left arrow-right square-split-horizontal columns-2 eye-off panels-top-left file-plus-2 chevrons-left-right keyboard text-cursor circle-pause refresh-cw save sliders-horizontal highlighter clapperboard rectangle-horizontal clock-3 circle-arrow-left file-image file-audio file-video audio-waveform panels-left-bottom pencil-ruler percent scan grid-2x2 crop rotate-ccw'.split(' ');

export function guideScenes(ui) {
	const { c, logo, rect, windowBox, icon, label, pointer, advance, hint, row,
		paper, well, muted, cyan, panel, drawShapes } = ui;
	const dark = '#141519', tint = '#123f49', edge = '#ffffff22', rose = '#f58eac', green = '#62e6b7';
	const stages = {};
	const ease = (t, a, b) => advance(t, a, b - a);
	const lerp = (a, b, n) => a + (b - a) * n;
	function line(points, color = paper, width = 2, dash = []) {
		c.save();
		c.beginPath();
		c.setLineDash(dash);
		c.strokeStyle = color;
		c.lineWidth = width;
		c.lineJoin = c.lineCap = 'round';
		points.forEach(([x, y]) => c.lineTo(x, y));
		c.stroke();
		c.restore();
	}
	function ring(x, y, r, ink = cyan, fill, width = 2) {
		c.beginPath();
		c.arc(x, y, r, 0, Math.PI * 2);
		if (fill) { c.fillStyle = fill; c.fill(); }
		if (ink) { c.strokeStyle = ink; c.lineWidth = width; c.stroke(); }
	}
	function image(bg, x, y, w, h, radius = 0, zoom = 1, dx = 0, dy = 0) {
		c.save();
		c.beginPath();
		c.roundRect(x, y, w, h, radius);
		c.clip();
		const scale = Math.max(w / bg.width, h / bg.height) * zoom;
		const sw = bg.width * scale, sh = bg.height * scale;
		c.drawImage(bg, x + (w - sw) / 2 + dx, y + (h - sh) / 2 + dy, sw, sh);
		c.restore();
	}
	function key(str, x, y) {
		c.font = '640 20px Inter, Arial';
		const width = c.measureText(str).width + 36;
		rect(x, y, width, 40, 10, '#121519f5', '#ffffff60');
		label(str, x + 18, y + 20, 20, paper, 640);
	}
	function chip(x, y, name, active = false, size = 24) {
		if (active) rect(x - 21, y - 21, 42, 42, 10, tint, '#36cadd55');
		icon(name, x, y, size, active ? cyan : muted);
	}
	function button(x, y, w, text, active = false, name) {
		rect(x, y, w, 46, 12, active ? cyan : well, edge);
		if (name) icon(name, x + 24, y + 23, 20, active ? paper : muted);
		label(text, x + (name ? 45 : 16), y + 23, 19, active ? '#052026' : paper, 650);
	}
	function click(t, steps, start = [760, 422]) {
		const path = [[0, ...start]];
		for (const [time, x, y] of steps) path.push([time, x, y], [time + .32, x, y]);
		pointer(t, path, steps.map(([time]) => time));
	}
	function frame(bg, opts = {}) {
		rect(0, 0, 1024, 576, 0, dark);
		image(bg, 0, 62, 1024, 514, 0, opts.zoom, opts.dx, opts.dy);
		if (opts.dim) rect(0, 62, 1024, 514, 0, '#06091280');
		c.drawImage(logo, 17, 16, 30, 30);
		icon('chevron-left', 76, 31, 22);
		if (opts.files) {
			label(opts.files, 96, 32, 17, muted);
			icon('chevron-right', 169, 31, 22);
		}
		const x = opts.files ? 202 : 120;
		icon(opts.audio ? 'audio-lines' : 'film', x, 31, 23, rose);
		label(opts.title ?? 'Coastline', x + 22, 32, 21, paper, 650);
		rect(358, 11, 95, 40, 11, well, edge);
		icon('history', 379, 31, 19, cyan);
		label('v' + (opts.version ?? 2), 397, 32, 18);
		icon('chevron-down', 434, 31, 16);
		rect(463, 11, 65, 40, 11, well, edge);
		ring(482, 31, 6, null, opts.status ?? '#ffc462');
		icon('chevron-down', 508, 31, 16);
		icon(opts.status === rose ? 'circle-arrow-left' : 'circle-x', 554, 31, 22, rose);
		for (const [i, name] of ['image', 'columns-2', 'message-square', 'link-2',
			'settings', 'panels-top-left', 'circle-question-mark', 'pin'].entries())
			chip(637 + i * 51, 31, name, opts.active === name, 22);
	}
	const tools = ['mouse-pointer-2','map-pin','type','pencil','square','eraser','message-square-plus','ratio','ruler','ellipsis','eye'];
	function palette(active, x = 14, y = 78, horizontal = false) {
		const length = tools.length * 40 + 36;
		rect(x, y, horizontal ? length : 50, horizontal ? 50 : length, 15, '#18191efc', '#ffffff39');
		icon('grip-horizontal', x + (horizontal ? 16 : 25), y + (horizontal ? 25 : 15), 18);
		tools.forEach((member, i) => {
			const tool = member === 'pencil' && active === 'move-up-right' ? active : member;
			const tx = x + (horizontal ? 49 + i * 40 : 25), ty = y + (horizontal ? 25 : 49 + i * 40);
			if (tool === active) rect(tx - 19, ty - 18, 38, 36, 9, tint);
			icon(tool, tx, ty, 22, tool === active ? cyan : muted);
		});
	}
	function notePin(x, y, value = '1') {
		ring(x, y, 17, '#10151b', '#ffcd45');
		label(value, x - 6, y, 18, '#1c1601', 780);
	}
	function progress(x, y, w, n) {
		rect(x, y, w, 6, 3, '#ffffff48');
		rect(x, y, Math.max(3, w * n), 6, 3, cyan);
		ring(x + n * w, y + 3, 8, null, cyan);
	}
	function controls(n = .32, speed = '1×', active = '', playing = false) {
		const shade = c.createLinearGradient(0, 424, 0, 576);
		shade.addColorStop(0, '#00000000');
		shade.addColorStop(1, '#06070dfe');
		rect(0, 424, 1024, 152, 0, shade);
		progress(24, 486, 976, n);
		icon(playing ? 'pause' : 'play', 52, 531, 26, paper);
		icon('volume-2', 104, 531, 23, paper);
		label('00:' + String(Math.floor(n * 54)).padStart(2, '0') + ' / 00:54', 145, 532, 18);
		rect(286, 509, 146, 44, 22, '#111319e5');
		icon('minus', 308, 531, 19);
		label(speed, 342, 532, 19, speed === '1×' ? paper : cyan);
		icon('plus', 408, 531, 20);
		['repeat','message-square-plus','captions','settings','rectangle-horizontal','maximize'].forEach((a,i) =>
			chip(709 + 54 * i, 531, a, active === a, 24));
	}
	function pane(name, iconName, left = 595) {
		rect(left, 62, 1024 - left, 514, 0, panel);
		rect(left, 62, 1, 514, 0, edge);
		icon(iconName, left + 33, 99, 23, cyan);
		label(name, left + 57, 100, 22, paper, 680);
		icon('x', 991, 99, 20);
		rect(left, 133, 1024 - left, 1, 0, edge);
	}
	function typed(text, t, from, to) {
		return text.slice(0, Math.round(text.length * ease(t, from, to)));
	}

	// Frame gestures stay in the picture coordinate system.
	stages['text-move'] = (t, bg) => {
		frame(bg); palette('mouse-pointer-2');
		const move = ease(t, .9, 1.68), grow = ease(t, 2.4, 3.14), rotate = ease(t, 4, 4.94);
		const x = 350 + 178 * move, y = 361 - 53 * move, size = 39 + 17 * grow;
		const w = 4.6 * size, h = 1.2 * size;
		const gx = t < 1.72 ? 350 : 528, gy = t < 1.72 ? 283 : t < 3.2 ? 230 : 219;
		c.save();
		c.translate(x, y);
		c.rotate(rotate * Math.PI / 6);
		rect(-w / 2 - 14, -h / 2 - 8, w + 28, h + 16, 5, '#13151cf5');
		label('Sea mist', -w / 2 + 6, 0, size, paper, 620);
		c.setLineDash([5,4]);
		rect(-w/2-17, -h/2-11, w+34, h+22, 1, null, paper);
		c.restore();
		rect(gx - 71, gy - 24, 142, 48, 13, dark, edge);
		['move','scaling','rotate-cw'].forEach((n,i) => chip(gx-46 + 46*i, gy, n, t < 1.72 ? i===0 : t < 3.22 ? i===1 : i===2, 20));
		if (t > 3.35) key('Shift  ·  ' + Math.round(rotate * 2) * 15 + '°', 692, 137);
		pointer(t, [[0,194,403],[.88,304,283],[1.68,482,230],[1.96,482,230],[2.4,528,230],
			[3.14,581,230],[3.96,574,219],[4.94,616,219],[5.65,697,333]], [.9,2.4,4]);
	};
	stages['brush-size'] = (t, bg) => {
		frame(bg); palette('pencil');
		const a = ease(t, .74, 2.25), b = ease(t, 2.62, 3.47), d = ease(t, 4.05, 5.38);
		const radius = 8 + 66 * a - 51 * b;
		const x = 426 + d * 291, y = 312 + 64 * Math.sin(d * Math.PI);
		if (t < 3.7) {
			key('Shift  +  drag', 128, 110);
			rect(375, 177, 102, 40, 10, dark, edge);
			icon('chevrons-left-right', 400, 197, 20, cyan);
			label(String(Math.round(2 + 20*a - 15*b)), 433, 197, 20);
			const dx = 195 * a - 143 * b;
			line([[426,312],[426+dx,312]], '#ffffffbc', 2, [4,4]);
		}
		if (d > 0) {
			const path = Array.from({ length: 61 }, (_, i) => {
				const p = i * d / 60;
				return [426 + p * 291, 312 + 64 * Math.sin(p * Math.PI)];
			});
			line(path, '#ffcf4d', 46);
		}
		ring(x,y,radius,'#0e1621', '#f4c64d38', 4);
		ring(x,y,radius,paper,null,2);
		line([[x-4,y],[x+4,y]]); line([[x,y-4],[x,y+4]]);
	};
	stages.dock = (t,bg) => {
		frame(bg);
		const a = ease(t,.9,1.94), b = ease(t,2.9,4.05);
		const x = 14 + 196*a + 67*b, y = 78 + 19*a - 30*b;
		if (t < 4.08) palette('pencil', x, y);
		else palette('pencil', 274, 74, true);
		if (t > 2.95 && t < 4.12) rect(160, 66, 704, 5, 2, cyan);
		if (t > 4.45) hint('Dock at top', 441, 149);
		pointer(t, [[0,397,218],[.9,39,93],[1.94,235,112],[2.9,235,112],[4.05,302,82],[4.55,335,135],[5.6,440,262]], [.9,2.9,4.08]);
	};
	stages.guides = (t, bg) => {
		frame(bg);
		const on = t >= 1.83 && (t < 3.48 || t >= 4.67);
		if (on) {
			const inset = {x:0, y:62, w:1024, h:514};
			insetPreview(inset,[.05,.05,.05,.05]);
			c.save();
			c.setLineDash([7,5]);
			rect(102.4,113.4,819.2,411.2,0,null,paper);
			c.restore();
			key('5%', 884, 94);
			key('10%', 812, 134);
		}
		palette(on ? 'ratio' : 'mouse-pointer-2');
		if(t >= .75 && t < 1.83 || t >= 3.48 && t < 3.97 || t >= 4.67 && t < 5.16) {
			safeStrip(on ? 2 : -1, t < 1.83 && t >= 1.2 ? 2 : -1);
			if(t < 1.83 && t >= 1.2) hint('5% + 10%', 138, 387);
		}
		pointer(t,[[0,234,322],[.6,39,407],[.96,39,407],[1.34,98,407],[1.83,98,407],
			[2.4,273,328],[2.78,273,328],[3.48,39,407],[3.84,39,407],[4.1,165,397],
			[4.67,39,407],[4.92,39,407],[5.6,367,295]],[1.83,3.48,4.67]);
	};
	stages.inspect = (t, bg) => {
		frame(bg); palette('mouse-pointer-2');
		key('Alt  +  drag', 125, 104);
		const p = ease(t,1.16,3.61), x=278+p*426, y=383-p*121;
		if (t >= 1.16) {
			line([[278,383],[x,y]],dark,5); line([[278,383],[x,y]],cyan,2.5);
			ring(278,383,5,paper,dark);
			ring(x,y,6,paper,cyan);
			hint(Math.round(p * 824) + ' px   ·   15.9°',x-65,y-67);
		}
		pointer(t, [[0,190,250],[1.16,278,383],[3.61,704,262],[4.24,704,262],[5.31,822,363]], [1.16,3.61]);
	};
	stages.glide = (t, bg) => {
		const z=ease(t,.45,1.45), a=ease(t,1.91,2.74), b=1-Math.pow(1-ease(t,2.74,4.13),2), reset=t>=4.84;
		frame(bg,{ zoom: reset?1:1+z*1.1, dx:reset?0:-215*z+250*a+120*b, dy:reset?0:90*z-62*a-25*b });
		palette('mouse-pointer-2');
		key(t<1.8?'Scroll':t<4.7?'Middle  +  drag':'0   Fit',123,102);
		if (t>1.82 && t<2.8) icon('hand',320+250*a,358-62*a,39,paper);
		else pointer(t,[[0,320,358],[1.85,320,358],[2.74,570,296]]);
	};
	stages['pause-hide'] = (t,bg) => {
		frame(bg);
		const opacity=1-ease(t,2.68,2.96)+ease(t,4.04,4.2);
		c.save(); c.globalAlpha = opacity;
		controls(.35);
		if (t<1.8) key('Pause',140,403);
		c.restore();
		if(t<2.65 || t>4.02) pointer(t,[[0,150,454],[.6,52,531],[1.3,413,337],[4.02,413,337],[4.91,561,409]], [.6]);
	};


	function library(bg, opts = {}) {
		rect(0,0,1024,576,0,dark);
		rect(0,0,70,576,0,panel);
		c.drawImage(logo,19,18,32,32);
		['folder','clock-3','message-square','star','hard-drive','trash-2','settings'].forEach((i,k) =>
			chip(35,k<4?105+52*k:429+52*(k-4),i,i === opts.active));
		label(opts.projects?'Projects':'Projects    /    Shoreline',103,36,20);
		rect(553,15,369,43,11,well,edge);
		icon('search',578,37,19);
		label(opts.search || (opts.projects?'Search projects':'Search assets'),600,37,18,opts.search?paper:muted);
		icon('settings',975,37,23);
		rect(70,71,954,1,0,edge);
		label(opts.heading || (opts.projects?'All projects':'Shoreline'),110,124,32,paper,720);
		if (opts.bulk) {
			label(opts.bulk + ' selected',675,127,18,cyan);
			chip(854,126,'trash-2',true); icon('trash',926,126,24,rose);
		}
		if (!opts.projects) {
			chip(359,126,'folder-open',opts.open);
			chip(411,126,'ellipsis',opts.storage);
		}
		if (!opts.projects) button(111,167,163,opts.filter || 'All media',false,opts.filter ? 'film':'layout-grid');
		if (!opts.projects) button(286,167,149,'All statuses');
		chip(904,189,'layout-grid',!opts.list);
		chip(953,189,'list',opts.list);
	}
	function cards(bg, opts={}) {
		const names = opts.projects ? ['Shoreline','Bayside','Headland'] : ['Coastline','Blue hour','Headland'];
		const icons = ['film','image','audio-lines'];
		for (let i=0; i<(opts.count??3); ++i) {
			const x = opts.list ? 110 : 110+297*i;
			const y = opts.list ? 239+96*i : 240;
			const selected = opts.selected && i<opts.selected;
			const w = opts.list ? 863 : 276;
			const h = opts.list ? 84 : 242;
			rect(x,y,w,h,16,selected?tint:panel,selected?cyan:edge);
			if (i === 2 && !opts.list) {
				for(let j=0;j<78;j++) {
					const f = 7+30*Math.abs(Math.sin(j*.17)*Math.cos(j*.76));
					rect(x+20+j*3,y+80-f,2,2*f,1,cyan);
				}
			} else image(bg,x+5,y+5,opts.list?118:266,opts.list?74:153,12,1+i*.52);
			const left = opts.list ? x+141:x+17;
			const top = opts.list ? y+28:y+186;
			if (!opts.list && !opts.projects) {
				rect(x+13,y+14,74,34,9,'#090b12cc');
				icon(icons[i],x+32,y+31,18,i===0?rose:cyan);
				label('v'+(i===0?2:1),x+49,y+31,16);
			}
			if(opts.projects) icon('folder',left+10,top,20,cyan);
			label(names[i],left+(opts.projects?29:0),top,21,paper,670);
			label(opts.projects ? (3+i)+' assets' : i===1?'Approved':'Needs review',left,top+29,16,muted);
			icon('ellipsis',x+w-26,top,22);
			if (selected || (opts.star && !i)) {
				ring(x+w-31,y+32,17,tint,tint);
				icon(selected?'check':'star',x+w-31,y+32,21,cyan);
			}
		}
	}
	// Use the same fitted picture and tight return as the review transition.
	stages['card-motion']=(t,bg)=>{
		const open=1.24, back=4.12;
		const travel=(start,duration)=>1-Math.pow(1-Math.max(0,Math.min(1,(t-start)/duration)),4);
		const q=t<back?travel(open,.25):1-travel(back,.19);
		const inside=t>=open && t<back;
		if(inside){
			frame(bg);
			rect(0,62,1024,514,0,'#0d0d0f');
		} else {
			library(bg,{active:'folder',search:'Coast',filter:'Video'});
			cards(bg,{count:1});
			if(t>=back && q>0)rect(115,245,266,153,12,'#0d0d0f');
		}
		if(inside || q>0 || (t>open-.1 && t<open)){
			const w=lerp(266,514*16/9,q)*(1-.024*ease(t,open-.1,open)*(1-q)*(t<back?1:0));
			image(bg,lerp(248,512,q)-w/2,lerp(321.5,319,q)-w*9/32,w,w*9/16,12*(1-q));
		}
		if(inside){
			c.save();
			c.globalAlpha=ease(t,open,open+.18);
			controls(0);
			c.restore();
		}
		if(t>back+.25)hint('Same search, same place',418,300);
		pointer(t,[[0,663,393],[.98,268,314],[open+.4,268,314],[2.7,404,346],
			[3.81,76,31],[back+.38,76,31],[5.4,267,314]],[open,back]);
	};
	stages.browse=(t,bg)=>{
		const search=typed('Coast',t,.87,1.63), filtered=t>3.29;
		const list=t>4.65;
		library(bg, { active:'folder', search, filter:filtered?'Video':'', list });
		cards(bg,{count:search?1:3,list});
		if (t>2.24&&!filtered) {
			windowBox(110,223,210,206);
			['All media','Video','Audio','Image'].forEach((n,i)=>row(110,252+48*i,210,['layout-grid','film','audio-lines','image'][i],n,i===1));
		}
		click(t,[[.8,673,41],[2.24,224,194],[3.29,178,300],[4.65,954,191]],[457,212]);
	};
	stages.stars=(t,bg)=>{
		const picked=t>2.16, saved=t>4.22;
		library(bg,{active:saved?'star':'folder',heading:saved?'Favourites':'Shoreline'});
		cards(bg,{count:saved?1:3,star:picked});
		if(t>.82 && !picked) {
			windowBox(282,293,264,117);
			row(282,326,264,'star','Add to favourites',true);
			row(282,379,264,'hard-drive','Manage storage');
		}
		click(t,[[.82,360,427],[2.16,380,326],[4.22,38,260]],[478,305]);
	};
	stages.bulk=(t,bg)=>{
		const a=ease(t,.66,2.28), selected=t>2.72?3:t>=1.78?2:0;
		library(bg,{projects:true,active:'folder',bulk:selected});
		cards(bg,{projects:true,selected});
		if(t>=.66&&t<2.37) rect(93,224,634*a,271*a,4,'#28d9f626',cyan);
		if(t>=2.6&&t<3.66) key('Ctrl  +  A',403,506);
		if(t>=3.74&&t<4.82)hint('Move to Trash',687,163);
		if(t>=4.84)hint('Delete permanently',648,163);
		pointer(t,[[0,98,155],[.66,93,224],[2.28,727,495],[2.62,727,495],[3.71,854,126],[4.27,854,126],[4.86,926,126]],[.66,2.3]);
	};
	function preferences(bg, active) {
		library(bg,{active}); cards(bg);
		rect(0,0,1024,576,0,'#05070bcf');
		windowBox(101,57,822,462);
		rect(325,84,1,409,0,edge);
		label('Settings',129,109,26,paper,670);
		['Appearance','Storage','Cleanup','Trash'].forEach((label,i) => row(111,174+i*56,209,['settings','hard-drive','clock-3','trash-2'][i],label,active===i));
		icon('x',889,90,21);
	}
	stages.restore=(t,bg)=>{
		if(t<1.06) {library(bg,{projects:true});cards(bg,{count:2,projects:true});}
		else {
			preferences(bg,3);
			label('Trash',359,116,29,paper,700);
			if(t<4.34) {
				rect(357,184,528,98,13,well,edge);
				image(bg,418,196,112,73,9);
				rect(374,220,26,26,6,t>2.35?tint:null,t>2.35?cyan:muted);
				if(t>2.35)icon('check',387,233,20,cyan);
				label('Seascape',551,218,22);
				label('Project   ·   3 assets   ·   8 notes',551,250,18,muted);
				button(735,314,150,'Restore',t>2.35);
			} else {
				icon('circle-check',603,258,50,cyan);
				label('Project restored',513,321,23);
			}
		}
		click(t,[[1.06,34,480],[2.35,384,234],[4.34,800,339]],[237,362]);
	};
	stages.storage=(t,bg)=>{
		preferences(bg,t<4.17?1:2);
		if (t<4.17) {
			label('Import and storage limits',356,119,26,paper,700);
			['Save a snapshot','Link in place'].forEach((s,i) => {
				const on = i === 1;
				rect(359+260*i,169,245,63,13,on?tint:well,on?cyan:edge);
				icon(i?'link-2':'copy',391+260*i,201,22,on?cyan:muted);
				label(s,415+260*i,201,21);
			});
			label('Library limit',360,302,21);
			rect(708,277,155,52,12,well,t>1.83?cyan:edge);
			label(t>1.83?typed('50',t,1.87,2.3)+' GB':'0 GB',732,303,20);
			button(692,388,177,'Save settings',true);
			if(t>3.15)icon('check',652,412,25,cyan);
		} else {
			label('Cleanup',359,119,28,paper,690);
			label('Inactive projects',362,212,20);button(708,188,147,'30 days');
			label('Preview cleanup',360,324,21);
			icon('eye',830,324,26,cyan);
		}
		click(t,[[1.03,719,204],[1.83,756,304],[3.15,775,412],[4.17,236,284]],[450,278]);
	};
	stages['open-original']=(t,bg)=>{
		const choose = .97, open = 3.49, finish = 4.00;
		if (t < finish) {
			library(bg,{active:'folder',open:t>.48});
			cards(bg,{count:2});
			if (t>.47 && t<choose) hint('Open original',325,163);
			if (t>=choose) {
				const enter=ease(t,choose,choose+.18);
				rect(0,0,1024,576,0,'rgba(5,7,11,'+enter*.7+')');
				c.save(); c.translate(0,16*(1-enter)); c.globalAlpha=enter;
				windowBox(202,116,620,348);
				icon('folder',251,166,28,cyan);
				label('Exports',282,166,25,paper,680);
				rect(232,211,559,130,12,t>=2.01?tint:well,t>=2.01?cyan:edge);
				image(bg,248,227,174,98,7,1+.055*ease(t,choose,open));
				label('Reef_v03.mp4',449,257,23,paper,620);
				label('Video  ·  1920 × 1080',449,293,18,muted);
				button(639,376,151,'Open',t>2.01);
				c.restore();
			}
		}
		if(t>=open) {
			const a=ease(t,open,finish);
			if (a<1) image(bg,248*(1-a),lerp(227,62,a),lerp(174,1024,a),lerp(98,514,a),7*(1-a),1.055);
			else {
				frame(bg,{title:'Reef_v03',version:1,zoom:1.055+.035*ease(t,finish,6)});
				const offset=12*(1-ease(t,finish,finish+.27));
				rect(329,467+offset,366,54,13,'#111317f2',edge);
				icon('link-2',361,494+offset,22,cyan);
				label('Linked · original stays in place',388,494+offset,19,paper,590);
			}
		}
		click(t,[[choose,358,126],[2.01,380,298],[open,720,402]],[828,318]);
	};
	stages['find-originals']=(t,bg)=>{
		const view=.87, pick=2.13, scan=3.16, link=4.46;
		if (t<view) {
			library(bg,{active:'folder',storage:t>.3});
			cards(bg);
			if(t>.38)hint('Project storage',417,163);
		} else {
			preferences(bg,1);
			label('Project storage',358,117,25,paper,670);
			icon('link-2',371,186,23,cyan);
			label('Shoreline',396,186,24,paper,680);
			if(t<pick) {
				label('Check your export folder for exact matches.',359,256,20,muted);
				button(359,319,223,'Find originals',false,'folder-search');
			} else if(t<scan) {
				icon('folder',373,254,24,muted);
				label('Checking exports',398,254,20);
				rect(363,302,472,5,3,well);
				rect(363,302,472*ease(t,pick,scan),5,3,cyan);
			} else if(t<link) {
				label('Exact match',360,246,19,cyan);
				label('Coastline  ·  v2',360,296,21);
				label('1.2 GB',768,296,21,muted);
				button(357,368,211,'Link matches',true);
			} else {
				const offset=8*(1-ease(t,link,link+.25));
				icon('circle-check',375,251+offset,25,cyan);
				label('Original linked',400,251+offset,22,paper,650);
				label('Check playback before freeing space.',362,304+offset,20,muted);
				button(359,367+offset,219,'Restore snapshots');
				button(590,367+offset,185,'Free 1.2 GB');
			}
		}
		pointer(t,[[0,215,311],[view,411,126],[1.13,411,126],[pick,479,346],[2.44,479,346],[3.28,569,294],[link,475,390],[4.74,475,390],[6,656,447]],[view,pick,link]);
	};
	stages.protect=(t,bg)=>{
		frame(bg,{active:t<.79?'':'message-square'});
		if(t>.79) {
			pane(t<2.28?'Notes':'Details','message-square');
			if(t<2.28) {
				row(612,184,391,'file-text','Details',true);
			} else {
				label('Coastline.mp4',624,187,24,paper,660);
				label('1920 × 1080    ·    24 fps',624,229,19,muted);
				row(612,304,391,'folder','Show in folder');
				row(612,357,391,'shield-check',t>3.99?'Remove protection':'Protect version',true);
				if(t>3.99) {icon('shield-check',637,443,24,cyan);label('Version protected',663,443,20,green);}
			}
		}
		click(t,[[.79,740,32],[2.28,752,184],[3.99,779,357]],[600,225]);
	};
	stages.layout=(t,bg)=>{
		if(t<.74||t>3.45) {
			frame(bg,{active:t>4.3?'panels-top-left':''});
			if(t>4.3) {
				windowBox(611,70,368,262);
				label('Panels',643,109,24);
				['Header','Tools','Notes'].forEach((s,i)=>{
					label(s,645,165+i*60,21);
					button(795,142+i*60,157,i===1?'Pinned':'Auto-hide');
				});
			}
		} else {
			preferences(bg,0);
			label('Appearance',356,121,28,paper,700);
			label('Theme',360,202,21);button(705,177,158,'Dark');
			label('Accent colour',360,277,21);button(705,254,158,t>2.17?'Cyan':'Blue');
			ring(832,277,10,null,t>2.17?cyan:'#729bff');
		}
		click(t,[[.74,842,34],[2.17,793,275],[3.45,889,90],[4.3,894,34]],[709,190]);
	};

	stages.seek = (t,bg)=>{
		const hover=ease(t,.9,2.91), landed=t>=3.01;
		const n = landed ? .66+(t>4.54?.001:0) : .16;
		frame(bg,{zoom:landed?1.4:1,dx:landed?-65:0});
		controls(n);
		const x=258+hover*410;
		if(t>.75&&t<3.35) {
			rect(x-127,276,254,149,14,dark,paper);
			image(bg,x-124,279,248,143,12,1+hover*.40,-65*hover);
			key('00:'+Math.floor((x-24)/976*54),x-44,433);
		}
		if(t>=3.65)key('←   Frame   →',430,391);
		pointer(t,[[0,147,357],[.85,258,489],[2.91,668,489],[3.39,668,489],[4.21,735,335]],[3.01]);
	};
	stages.speed=(t,bg)=>{
		const rate=t<.74?'1×':t<1.57?'1.25×':t<2.56?'1.5×':t<3.3?'1.75×':t<4.96?'2×':'1×';
		frame(bg); controls(.18+t*.026,rate,'',true);
		if(t>2.13) key(t<4.5?'Shift  +  .':'Shift  +  R',291,402);
		pointer(t,[[0,306,403],[.74,409,531],[1.66,409,531],[2.14,470,446]],[.74,1.57]);
	};
	stages.loop=(t,bg)=>{
		frame(bg);
		const start=.26, end=.61;
		const n= t<.82 ? start : t<3.13?lerp(start,end,ease(t,1.22,2.9)) : t<4.28?end:start+((t-4.28)*.23)%(end-start);
		controls(n,'1×',t>=4.28?'repeat':'',t>4.28);
		if(t>.82) {
			const x=24+976*start,x2=24+976*(t<3.13?n:end);
			if(x2>x) rect(x,472,x2-x,17,3,'#31e2ff42');
			line([[x,462],[x,500]],cyan,3);
			key('I   In',x-24,408);
			if(t>=3.13) {
				line([[x2,462],[x2,500]],cyan,3);
				key('O   Out',x2-42,408);
			}
		}
		pointer(t,[[0,190,336],[.82,278,489],[1.22,278,489],[2.9,619,489],[3.37,619,489],[4.28,709,531]],[.82,3.13,4.28]);
	};
	stages.audio=(t,bg)=>{
		frame(bg,{audio:true,title:'Ocean mix'});
		rect(0,62,1024,514,0,'#23252b');
		rect(33,91,958,345,18,dark,edge);
		label('v2   Ocean mix.wav',59,122,20);label('−18.4 dBFS RMS',781,122,18,muted);
		rect(54,151,916,264,9,'#202228');
		const pick=ease(t,1.16,3.03);
		for (let i=0;i<9;i++) {
			const x=65+i*105;
			label('00:'+String(i*6).padStart(2,'0'),x,174,16,muted);
			line([[x,197],[x,415]],edge,1);
		}
		for (let i=0;i<451;i++) {
			const a=4+92*Math.abs(Math.sin(i*.031)*Math.cos(i*.28)*Math.sin(i*1.34));
			line([[61+i*2,302-a],[61+i*2,302+a]],'#32d2d8',1.5);
		}
		if(t<3.18)key('Shift  +  drag',376,205);
		if(pick>0) {
			rect(292,151,295*pick,264,0,'#2eedff2f');
			line([[292,151],[292,415]],cyan,2);line([[292+pick*295,151],[292+pick*295,415]],paper,2);
		}
		controls(.26);
		if(t>3.32)key('C',451,192);
		if(t>3.89) {
			windowBox(253,330,518,122);
			label('00:14 – 00:31',277,361,18,cyan);
			label(typed('Soften the waves',t,4.17,5.36)+'│',277,409,22);
			button(655,385,94,'Post',true);
		}
		pointer(t,[[0,190,203],[1.16,292,296],[3.03,587,296],[3.4,587,296],[4.38,794,383]],[1.16,3.03]);
	};
	stages.focus=(t,bg)=>{
		frame(bg);
		if(t<.91) {controls(.36);pane('Notes','message-square');palette('mouse-pointer-2');}
		else image(bg,0,0,1024,576);
		if(t>=2.31&&t<4.27) controls(.36);
		if(t<2.31) key('\\   Focus',408,268);
		else if(t<4.27) key('Shift + T    Theatre',388,268);
		else key('F    Fullscreen',420,268);
	};
	stages.captions=(t,bg)=>{
		frame(bg); controls(.38+t*.016,'1×',t>=1.07&&t<4.77?'captions':'',true);
		if(t>=1.07&&t<4.77) {
			rect(252,389,520,59,9,'#0d0e14ee');
			c.textAlign='center';
			label(t<2.99?'Follow the water’s edge.':'The sea is calm today.',512,419,28,paper,650);
			c.textAlign='left';
		} else if(t<1)hint('Show captions',700,413);
		pointer(t,[[0,672,363],[1.07,817,531],[1.39,817,531],[2.25,907,420],[3.84,907,420],[4.77,817,531]],[1.07,4.77]);
	};
	function transcript(t,bg,local) {
		frame(bg,{active:'message-square'});
		pane('Transcript','file-text',537);
		const start = local ? 3.05 : 3.54;
		if(t<start) {
			label('Provider',566,190,20,muted);
			button(733,168,258,local?'Scribe · Offline':'ElevenLabs API',false);
			icon('chevron-down',968,190,18);
			label('Language',566,258,20,muted);
			button(794,235,197,local?'English':'Auto',false);
			if(!local) {
				label('Scribe v2',567,317,19);
				label('Audio goes to ElevenLabs.',566,375,19,muted);
				label('API charges may apply.',566,403,19,muted);
			} else {
				label('Audio stays on this PC.',566,353,20,green);
				label('No API key needed.',566,387,18,muted);
			}
			button(563,456,429,local?'Install Scribe…':'Generate transcript',true);
			if(local && t>1.31) {
				rect(0,0,1024,576,0,'#06080aaa');
				windowBox(261,158,501,236);
				label('Install Scribe and transcribe v2?',285,203,24,paper,650);
				label('One-time download   ·   Offline audio',285,259,20,muted);
				button(294,315,125,'Cancel');
				button(489,315,246,'Install and generate',true);
			}
		} else if(t<4.97) {
			const n=ease(t,start,4.96);
			label(local&&n<.5?'Installing Scribe…':'Transcribing v2…',566,226,23,paper,670);
			label(Math.round(n*100)+'%',898,226,20,cyan);
			progress(568,277,402,n);
			button(806,334,120,'Cancel');
		} else {
			button(568,164,408,'Search transcript',false,'search');
			for(const [i,line] of ['The sea is calm today.', 'Follow the water’s edge.', 'Look towards the horizon.'].entries()) {
				label('00:0'+i*3,568,258+i*62,18,cyan);
				label(line,652,258+i*62,19);
			}
		}
		if(local)pointer(t,[[0,913,195],[1.31,704,479],[1.57,704,479],[3.05,614,335],[3.42,833,232],[5.44,897,197]],[1.31,3.05]);
		else click(t,[[3.54,712,479]],[889,191]);
	}
	stages.scribe=(t,bg)=>transcript(t,bg,true);
	stages.api=(t,bg)=>transcript(t,bg,false);

	function versionTag(n, x, y) {
		rect(x,y,76,36,10,'#0a0c14db');
		icon('film',x+21,y+18,17,rose);
		label('v'+n,x+39,y+18,17);
	}
	stages.versions=(t,bg)=>{
		const old=t>2.8&&t<4.74;
		frame(bg,{version:old?1:2,zoom:old?1.59:1,dx:old?-168:0});
		controls(.29);
		if(t>.71&&t<2.8){
			windowBox(292,72,377,231);
			label('Version history',313,107,21,paper,680);
			button(310,141,341,typed('v1',t,1.24,1.69)||'Search versions',false,'search');
			row(301,242,353,'film','v1    First cut',true);
		}
		if (t>3.28) key(t<4.74?'S    Switch back':'v2',416,366);
		click(t,[[.71,403,35],[1.24,475,169],[2.8,453,242]],[203,174]);
	};
	stages.wipe=(t,bg)=>{
		frame(bg,{active:'columns-2'});
		if(t>.64&&t<1.82) {
			windowBox(440,73,360,157);
			label('Compare v2 against version',459,110,21);
			row(449,174,342,'film','v1    First cut',true);
		}
		const w = 512+220*ease(t,3.51,4.51)-381*ease(t,4.51,5.66);
		if(t>=1.82){
			rect(0,62,1024,58,0,panel,edge);
			['Side by side','Wipe','Blink','Difference'].forEach((n,i)=>{
				const active=i===(t<2.73?0:1);
				const x=[213,405,544,688][i];
				if(active) rect(x-15,71,i?99:158,40,9,tint);
				label(n,x,91,20,active?cyan:muted);
			});
			if(t<2.73){
				rect(0,120,1024,456,0,'#111217');
				image(bg,0,187,510,290,0,1.45); image(bg,514,187,510,290);
			}else{
				image(bg,0,120,1024,456);
				c.save();c.beginPath();c.rect(0,120,w,456);c.clip();
				image(bg,0,120,1024,456,0,1.45);c.restore();
				line([[w,120],[w,576]],paper,3);
				ring(w,334,24,dark,well);icon('chevrons-left-right',w,334,21,cyan);
			}
			versionTag(1,21,141); versionTag(2,923,141);
		}
		pointer(t,[[0,454,258],[.64,688,33],[.92,688,33],[1.82,590,175],[2.13,590,175],[2.73,439,91],[3.51,512,334],[4.51,732,334],[5.66,351,334]],[.64,1.82,2.73,3.51]);
	};
	stages.reference=(t,bg)=>{
		frame(bg,{active:'image'});
		if(t>.64&&t<2.11){
			windowBox(399,72,435,185);
			label('Reference',421,111,22,paper,680);
			row(407,170,419,'file-plus-2','Open image or video',true);
			label('Local files stay in this review tab.',426,221,18,muted);
		} else if(t>=2.11&&t<3.54) {
			windowBox(273,156,505,206);
			label('Open',305,195,22);
			image(bg,300,239,126,88,8,1.86,32,-17);
			label('Colour study.jpg',450,279,20);
			button(665,259,94,'Open',true);
		} else if(t>=3.54) {
			rect(0,62,1024,514,0,dark);
			image(bg,0,153,510,312); image(bg,514,153,510,312,0,1.86,117,-49);
			versionTag(2,19,169);
			hint('Reference',534,169);
			label('Coastline',32,503,20);label('Colour study.jpg',542,503,20,cyan);
		}
		click(t,[[.64,636,31],[2.11,543,169],[3.54,706,280]],[398,256]);
	};
	stages.navigation=(t,bg)=>{
		const which=t<.84?1:t<4.24?2:3;
		frame(bg,{files:which+' / 3',title:['','Coastline','Bay','Harbour'][which],
			zoom:1+(which-1)*.54,dx:which===2?151:which===3?-230:0});
		controls(.31);
		if(t>2.31&&t<4.24){
			windowBox(185,74,291,181);
			['Coastline','Bay','Harbour'].forEach((name,i)=>row(194,109+i*55,273,'film',name,i===2));
		}
		click(t,[[.84,169,31],[2.31,252,31],[4.24,302,220]],[306,166]);
	};
	stages.erase=(t,bg)=>{
		frame(bg);palette('eraser');
		const p=ease(t,1.27,2.62), x=474+126*p,y=232+173*p;
		const erase=t>=1.27&&t<4.47;
		const path = (a,b)=>Array.from({length:60},(_,i)=>{
			const k=lerp(a,b,i/59);
			return [237+565*k,330+74*Math.sin(k*Math.PI*2)];
		});
		if(erase&&p>.11) {
			const gap=ease(t,1.63,1.98);
			line(path(0,.5-.067*gap),'#ffcc33',13);
			line(path(.5+.067*gap,1),'#ffcc33',13);
		} else line(path(0,1),'#ffcc33',13);
		if(t>3.55) key('Ctrl  +  Z',428,121);
		if(t<3.53) {
			key('X',124,113);
			ring(x,y,38,dark,null,4);ring(x,y,38,paper);
		}
	};

	function noteCard(y, text, options={}) {
		const { version=2, number=1, done=false }=options;
		rect(610,y,397,122,14,well,edge);
		ring(643,y+32,13,done?green:muted,done?tint:null);
		if(done) icon('check',643,y+32,18,cyan);
		label('Note '+number,673,y+34,19,paper,650);
		label('v'+version+'    ·    00:18',857,y+34,17,muted);
		label(text,634,y+74,20);
		label(done?'Resolved':'Reply',634,y+103,16,done?green:muted);
	}
	function composer(text, linked=false, dropping=false) {
		windowBox(201,354,632,183);
		label('00:18',226,385,17,cyan);
		icon('paperclip',790,385,21,muted);
		rect(218,406,596,65,10,dropping?tint:dark,dropping?cyan:edge);
		label(dropping?'Drop to link a local path':text,235,438,21,dropping?cyan:paper);
		if(linked){
			icon('link-2',243,505,20,cyan);
			label('D:\\Studio\\Reference\\Sea.jpg',265,505,18,muted);
		}
		button(713,484,100,'Post',true);
	}
	stages.pins=(t,bg)=>{
		frame(bg);
		if(t<5.13)palette('map-pin');
		if(t>=1.49)notePin(405,250);
		if(t>=1.83&&t<5.13)key('C',151,145);
		if(t>=2.36&&t<5.13)composer(typed('Lift the shadows',t,2.45,4.1)+'│');
		if(t>=5.13){pane('Notes','message-square');noteCard(184,'Lift the shadows');}
		click(t,[[.48,39,167],[1.49,405,250],[5.13,759,504]],[215,235]);
	};
	stages['file-path']=(t,bg)=>{
		frame(bg,{dim:true});
		const p=ease(t,1.1,2.85), dropped=t>=2.85;
		composer('Match these colours',dropped,p>.61&&!dropped);
		if(!dropped){
			windowBox(94,97,347,183);
			icon('folder',123,132,22,cyan);label('Reference',145,132,20);
			rect(111,163,312,96,11,p>.01?tint:well);
			image(bg,124,175,109,71,9,1.8,20,-18);
			label('Sea.jpg',253,211,21);
			if(p>.01) {
				const x=188+p*232,y=215+p*220;
				image(bg,x+13,y-37,102,66,9,1.8,20,-18);
				ring(x+105,y+25,15,dark,tint);
				icon('link-2',x+105,y+25,20,cyan);
			}
		} else {
			hint('Local path only',395,211);
			if(t>5.07) {
				frame(bg,{active:'message-square'});
				pane('Notes','message-square');
				noteCard(160,'Match these colours');
				icon('link-2',637,316,21,cyan);
				label('D:\\Studio\\Reference\\Sea.jpg',665,317,18,muted);
			}
		}
		pointer(t,[[0,355,242],[1.1,188,215],[2.85,420,435],[3.24,420,435],[4.92,768,505],[5.23,768,505],[5.85,793,374]],[1.1,2.85,5.07]);
	};
	stages.older=(t,bg)=>{
		frame(bg,{active:'message-square'});
		pane('Notes','message-square');
		label('Open',624,171,19,cyan);label('Resolved',717,171,19,muted);
		chip(970,171,'list-filter',t>=.83);
		noteCard(214,'Lift the shadows.');
		if(t>2.43) noteCard(354,'Keep the horizon level.',{version:1,number:2});
		if(t>.83&&t<3.11) {
			windowBox(675,201,313,165);
			rect(698,223,24,24,5,t>2.43?tint:well,cyan);
			if(t>2.43) icon('check',710,234,19,cyan);
			label('All versions',739,236,21);
			label('Notes and marks by',700,286,17,muted);
			label('Everyone',700,326,20,cyan);
		}
		if(t>4.18)rect(610,354,397,122,14,null,cyan);
		pointer(t,[[0,780,344],[.83,970,172],[1.25,970,172],[2.43,710,236],[2.87,710,236],[4.18,785,430]], [.83,2.43]);
	};
	stages.reply=(t,bg)=>{
		frame(bg,{active:'message-square'});pane('Notes','message-square');
		const posted=t>=3.34, done=t>=5.11;
		noteCard(173,'Can we lift these shadows?',{done});
		if(t>.73&&!posted) {
			rect(613,310,341,58,11,dark,cyan);
			label(typed('Fixed in v2.',t,1.28,2.73)+'│',632,339,20);
			chip(981,339,'send',true);
		} else if(posted){
			line([[630,315],[630,393]],cyan,2);
			label('You',652,332,17,muted);label('Fixed in v2.',652,371,21);
		}
		if(done) hint('Resolved',148,424);
		click(t,[[.73,649,275],[3.34,980,339],[5.11,643,205]],[750,206]);
	};
	stages.queue=(t,bg)=>{
		const i=t<2.66?0:t<4.46?1:2;
		frame(bg,{active:'message-square'});
		pane('Notes','message-square');
		key('Shift  +  ]',151,121);
		if(t>.74){
			chip(640,174,'chevron-left');
			label(String(i+1)+' / 3   open',735,174,20,cyan);
			chip(972,174,'chevron-right',true);
			notePin([387,249,433][i],[229,390,346][i],String(i+1));
			noteCard(235,['Lift the shadows.','Cover the cut.','Hold for two frames.'][i],{number:i+1});
		}
		click(t,[[2.66,971,173],[4.46,971,173]],[616,299]);
	};
	stages.decision=(t,bg)=>{
		const status=t<1.0||t>2.25&&t<4.54?'#ffc462':t<2.26?rose:green;
		frame(bg,{status});
		if(t>.98&&t<2.26)hint('Rejected   ·   Click to undo',457,87);
		if(t>=3.25&&t<4.54){
			windowBox(350,67,305,166);
			['Needs review','Approved','Rejected'].forEach((str,i)=>{
				ring(378,99+i*50,7,null,['#ffc462',green,rose][i]);
				label(str,403,99+i*50,20,i===1?green:paper);
			});
		}
		if(t>=4.54)hint('Approved',425,88);
		click(t,[[1,554,31],[2.26,554,31],[3.25,503,32],[4.54,471,149]],[392,164]);
	};
	stages['copy-link']=(t,bg)=>{
		frame(bg);
		const n=t<1.36?.13:.63;
		controls(n);
		if(t>2.41&&t<3.72)hint('Copy view link',670,84);
		if(t>3.74) {
			windowBox(287,221,449,99);
			icon('check-check',332,270,31,cyan);
			label('View link copied   ·   00:34',369,271,23);
		}
		click(t,[[1.36,639,488],[3.74,789,31]],[188,346]);
	};
	function strip(names, start, active, hover = -1) {
		windowBox(74, start-24, 48, names.length*40+8);
		names.forEach((name,i)=>{
			const y=start+i*40, selected=Array.isArray(active)?active.includes(i):i===active;
			if(selected || hover===i) rect(80,y-18,36,36,9,selected?tint:'#393c45');
			const ink=selected?cyan:hover===i?paper:muted;
			if(name==='narratives') {
				rect(91,y-10,14,20,3,null,ink);
				line([[94,y-7],[102,y-7],[102,y-1],[100,y+1],[100,y+5],[94,y+5],[94,y-7]],ink,1.5);
			} else icon(name,98,y,21,ink);
		});
	}
	function safeStrip(active, hover) {
		strip(['narratives','smartphone','ratio','scan','sliders-horizontal'],327,active,hover);
	}
	function customPanel(bottom) {
		windowBox(74,191,293,355);
		icon('chevron-left',97,215,18);
		label('Safe zones',119,215,17,paper,670);
		label('Done',304,215,16,cyan,660);
		rect(87,241,267,34,9,dark);
		rect(281,243,71,30,7,tint);
		for(const [name,x] of [['Both',99],['Action',157],['Title',227],['Custom',289]])
			label(name,x,258,14,name==='Custom'?cyan:muted);
		icon('crop',98,301,18);label('Crop preview',119,301,15);
		label('Original',266,301,15,muted);icon('chevron-down',338,301,16);
		label('Custom margins',91,338,15,muted);
		icon('unlink-2',297,338,17);icon('rotate-ccw',335,338,17);
		for(const [i,[name,n]] of [['Top',10],['Right',10],['Bottom',bottom],['Left',10],['Shade',28]].entries()){
			const y=376+i*35, pos=160+138*n/(i===4?80:49);
			label(name,91,y,14,muted);
			rect(160,y-2,138,5,3,'#494c55');
			rect(160,y-2,pos-160,5,3,cyan);
			ring(pos,y,6,null,paper);
			label(n+'%',310,y,14,muted);
		}
	}
	function insetPreview(box, pads) {
		const {x,y,w,h}=box, [top,right,bottom,left]=pads;
		const a=x+left*w, b=y+top*h, d=x+w*(1-right), e=y+h*(1-bottom);
		for(const [x,y,w,h] of [[0,62,1024,b-62],[0,e,1024,576-e],[0,b,a,e-b],[d,b,1024-d,e-b]])
			rect(x,y,w,h,0,'#05080e83');
		for (const [color,width] of [['#07111d88',4],[paper,2]])
			line([[a,b],[d,b],[d,e],[a,e],[a,b]],color,width,[7,5]);
		return {a,b,d,e};
	}
	stages.instagram = (t,bg)=>{
		frame(bg);
		const on=t>=.74, k=514/1920, x=(1024-1080*k)/2;
		const y=lerp(491,384,ease(t,2.53,4.2));
		if (on) {
			c.save();
			c.translate(x,62); c.scale(k,k);
			const boundary=()=>{
				c.moveTo(68,243);c.lineTo(986,243);
				c.arc(986,956,97,-Math.PI/2,-Math.PI,true);
				c.lineTo(889,1533);c.lineTo(68,1533);c.closePath();
			};
			c.beginPath(); c.rect(-x/k,0,1024/k,1920); boundary();
			c.fillStyle='#03070c7a'; c.fill('evenodd');
			c.beginPath(); boundary();
			c.lineWidth=10; c.strokeStyle='#07141777'; c.stroke();
			c.lineWidth=5; c.strokeStyle='#42e4dc'; c.stroke();
			c.restore();
			rect(x,62,1080*k,514,0,null,'#ffffffdf');
			if(t>=1.32) hint('Social - Vertical posts',675,103);
		}
		c.save();
		c.shadowColor='#061121';c.shadowBlur=7;
		label('Low tide',420,y,38,paper,760);
		c.restore();
		if(t>=1.73) {
			rect(409,y-32,175,64,5,null,y>440?rose:cyan);
			chip(497,y-61,'move',true,20);
		}
		palette(on?'ratio':'mouse-pointer-2');
		if(on&&t<1.5) safeStrip(0);
		pointer(t,[[0,206,339],[.74,39,407],[1.17,39,407],[1.73,471,492],[2.07,471,492],
			[2.47,497,430],[2.53,497,430],[4.2,497,323],[4.44,497,323],[5.46,770,355]],[.74,1.73,2.53,4.2]);
	};
	stages['social-ads']=(t,bg)=>{
		frame(bg);
		const w=514*9/16,x=(1024-w)/2;
		if(t>=1.9){
			insetPreview({x,y:62,w,h:514},[.14,.06,.35,.06]);
			rect(x,62,w,514,0,null,'#ffffffdf');
			hint('Social ads',692,103);
		}
		palette(t>=1.9?'ratio':'mouse-pointer-2');
		if(t>=.74&&t<1.9){
			safeStrip(-1,t>=1.12?1:-1);
			if(t>=1.12)hint('Social ads',139,347);
		}
		const y=lerp(427,329,ease(t,3.05,4.53));
		c.save();c.shadowColor='#07101f';c.shadowBlur=9;
		label('Low tide',438,y,38,paper,760);c.restore();
		if(t>2.45) {
			rect(425,y-32,174,64,5,null,y>362?rose:cyan);
			chip(512,y-61,'move',true,20);
		}
		pointer(t,[[0,194,292],[.56,39,407],[.88,39,407],[1.24,98,367],[1.9,98,367],
			[2.45,524,430],[2.64,524,430],[3.05,512,366],[4.53,512,268],[4.92,512,268],[5.65,715,343]],[1.9,2.45,3.05,4.53]);
	};
	stages['custom-margins']=(t,bg)=>{
		frame(bg);
		const on=t>=1.64;
		const f=ease(t,2.52,4.04), bottom=Math.round(10+21*f);
		if (on) {
			const {e}=insetPreview({x:0,y:62,w:1024,h:514},[.1,.1,bottom/100,.1]);
			hint(bottom+'%',752,e+5);
		}
		palette(on?'ratio':'mouse-pointer-2');
		if(t>=.71&&!on) {
			safeStrip(-1,t>=1.07?3:-1);
			if(t>=1.07) hint('Custom',139,427);
		}
		if(on&&t<4.94) customPanel(bottom);
		pointer(t,[[0,181,301],[.55,39,407],[.96,39,407],[1.28,98,447],[1.64,98,447],[1.92,98,447],
			[2.52,188,446],[4.04,247,446],[4.33,247,446],[4.94,317,215],[5.69,645,409]],[1.64,2.52,4.04,4.94]);
	};
	// The ruler occupies the gutter. Only the actual guides cross the frame.
	const film = {x:152, y:105, w:800, h:450, rail:30};
	function board(bg, percent=false, active='ruler') {
		const {x,y,w,h,rail}=film;
		frame(bg);
		rect(0,62,1024,514,0,'#0d0d0f');
		image(bg,x,y,w,h);
		rect(x-rail,y-rail,w+rail,rail,0,'#1b1d22');
		rect(x-rail,y,rail,h,0,'#1b1d22');
		label(percent?'%':'px',x-23,y-15,14,cyan);
		for(const horizontal of [true,false]){
			const span=horizontal?w:h, pixels=horizontal?1920:1080;
			const interval=percent?span/(horizontal?50:25):span*40/pixels;
			for(let i=0;i*interval<=span;i++){
				const pos=i*interval,big=i%5===0;
				const value=percent?Math.round(100*pos/span)+'%':String(i*40);
				if(horizontal){
					line([[x+pos,y],[x+pos,y-(big?10:5)]],muted,1.2);
					if(big&&pos<w-39)label(value,x+pos+4,y-15,13,muted);
				} else {
					line([[x,y+pos],[x-(big?10:5),y+pos]],muted,1.2);
					if(i&&big) {
						c.save();c.translate(x-17,y+pos-5);c.rotate(-Math.PI/2);
						label(value,0,0,13,muted);c.restore();
					}
				}
			}
		}
		palette(active);
	}
	const gold='#ffcf67';
	const rulerTools=['ruler','percent','magnet','grid-3x3','grid-2x2','drafting-compass','contrast'];
	function putGuide(vertical, pos, active=false, snapped=false) {
		const {x,y,w,h}=film;
		if(pos<(vertical?x:y))return;
		const segment=vertical?[[pos,y],[pos,y+h]]:[[x,pos],[x+w,pos]];
		line(segment,'#00203399',4);line(segment,snapped?gold:active?'#9cffff':cyan,2);
		c.save();
		if(vertical)c.translate(pos,y);
		else {c.translate(x,pos);c.rotate(-Math.PI/2);}
		if(active){
			const n=Math.round((pos-(vertical?x:y))*(vertical?1920/w:1080/h));
			if(snapped) {
				rect(-44,-29,88,28,6,'#4c3711');
				icon('magnet',-31,-15,16,gold);
				label(n+' px',-18,-15,14,'#ffdf8a',680);
			} else {
				rect(-38,-29,76,28,6,tint);
				label(n+' px',-29,-15,15,'#c2faff',680);
			}
		} else {
			c.fillStyle=cyan;
			c.beginPath();c.moveTo(-6,-9);c.lineTo(0,0);c.lineTo(6,-9);c.fill();
		}
		c.restore();
	}
	stages.rulers=(t,bg)=>{
		if(t<.62) { frame(bg);palette('mouse-pointer-2'); }
		else board(bg);
		if(t>=.62&&t<1.13)strip(rulerTools,298,[0,2]);
		if(t>=1.42&&t<1.9) {
			rect(866,77,82,26,5,tint);label('Drag ↓',880,90,15,cyan);
		}
		if(t>=1.9) putGuide(false,lerp(90,255,ease(t,1.9,2.9)),t<3.23);
		if(t>=3.63&&t<4.04) {
			c.save();c.translate(137,506);c.rotate(-Math.PI/2);
			rect(-42,-13,84,26,5,tint);label('Drag',-19,0,15,cyan);c.restore();
		}
		if(t>=4.04)putGuide(true,lerp(137,552,ease(t,4.04,5.14)),t<5.49,t>5.07&&t<5.49);
		pointer(t,[[0,206,337],[.62,39,447],[.88,39,447],[1.55,464,90],[1.9,464,90],
			[2.9,464,255],[3.17,464,255],[3.74,137,380],[4.04,137,380],
			[5.14,552,380],[5.35,552,380],[5.86,704,437]],[.62,1.9,2.9,4.04,5.14]);
	};
	stages['move-guides']=(t,bg)=>{
		board(bg,false,'mouse-pointer-2');
		const yy=lerp(255,405,ease(t,1.49,2.66));
		const xx=lerp(552,137,ease(t,3.92,5.02));
		putGuide(false,yy,t>1.18&&t<3.01);
		putGuide(true,xx,t>3.58);
		pointer(t,[[0,167,214],[.47,39,127],[.75,39,127],[1.23,365,255],[1.49,365,255],
			[2.66,365,405],[2.94,365,405],[3.61,552,315],[3.92,552,315],[5.02,137,315],
			[5.3,137,315],[5.94,348,275]],[.47,1.49,2.66,3.92,5.02]);
	};
	stages['ruler-grids']=(t,bg)=>{
		const {x,y,w,h}=film;
		board(bg,t>=1.19);
		if(t>=2.86&&t<4.32) {
			strip(rulerTools,298,[1,2],t>3.52?3:-1);
			if(t>3.52)hint('Rule of thirds',139,398);
		}
		if(t>=4.32)for(const n of [1/3,2/3]){
			line([[x+w*n,y],[x+w*n,y+h]],'#ffffffec',1.5);
			line([[x,y+h*n],[x+w,y+h*n]],'#ffffffec',1.5);
		}
		pointer(t,[[0,440,274],[.82,137,90],[1.19,137,90],[1.6,137,90],[2.65,39,447],[3.16,39,447],
			[3.6,98,418],[4.32,98,418],[4.56,98,418],[5.71,583,292]],[1.19,4.32]);
	};
	function alignHint(x,y) {
		const frameX=film.x, frameY=film.y;
		for(const [stroke,w] of [['#181206b0',4],[gold,2]]) {
			if(x!=null) line([[x,frameY],[x,frameY+film.h]],stroke,w,[6,4]);
			if(y!=null) line([[frameX,y],[frameX+film.w,y]],stroke,w,[6,4]);
		}
		if(x!=null && y!=null)ring(x,y,4,'#382b10',gold,1.5);
	}
	stages['smart-snap']=(t,bg)=>{
		board(bg);
		if(t>.53 && t<2.04) {
			strip(rulerTools,298,t>=1.54?[0,2]:0,t>1.03?2:-1);
			if(t>1.03)hint('Smart snapping   Q',137,357);
		}
		const n=ease(t,2.47,3.64), free=ease(t,4.18,5.16);
		const locked=n>.984&&t<4.18;
		if(t>=2.47)putGuide(true,locked?552:lerp(137,556,n)+free*39,t<5.48,locked);
		if(t>=4.18&&t<5.48)key('Alt',712,176);
		pointer(t,[[0,242,331],[.38,39,447],[.81,39,447],[1.16,98,378],[1.54,98,378],
			[1.84,98,378],[2.33,137,303],[2.47,137,303],[3.64,556,303],[4.18,556,303],
			[5.16,595,303],[5.48,595,303],[5.98,743,414]],[1.54,2.47,5.48]);
	};
	stages['snap-spacing']=(t,bg)=>{
		board(bg);
		putGuide(true,272);
		putGuide(true,552);
		const a=lerp(137,830,ease(t,.59,1.96)), b=lerp(137,410,ease(t,3.36,4.57));
		if(t>=.59)putGuide(true,a>=827?832:a,t<2.68,a>=827&&t<2.68);
		if(t>=3.36)putGuide(true,b>=407?412:b,t<5.29,b>=407&&t<5.29);
		if(t<2.8)hint('Mirror',648,143);
		if(t>3.01)hint('Halfway',648,143);
		pointer(t,[[0,325,187],[.43,137,344],[.59,137,344],[1.96,830,344],[2.68,830,344],
			[3.18,137,256],[3.36,137,256],[4.57,410,256],[5.29,410,256],[5.98,646,371]],
			[.59,2.68,3.36,5.29]);
	};
	stages['snap-text']=(t,bg)=>{
		board(bg,false,'mouse-pointer-2');
		const step=ease(t,.73,2.01), turn=ease(t,3.68,4.79);
		const x=lerp(342,552,step), y=lerp(423,330,step);
		const locked=step>.98 && t<2.68, rotated=turn>.94;
		const gx=t<2.68?342:552,gy=t<2.68?349:t<5.41?256:199;
		c.save();
		c.translate(locked?552:x,locked?330:y);
		c.rotate((rotated?45:turn*44)*Math.PI/180);
		rect(-102,-33,204,66,8,'#101319f4');
		label('Sea mist',-78,0,37,paper,670);
		c.setLineDash([5,4]);rect(-105,-36,210,72,2,null,paper);c.restore();
		if(locked)alignHint(552,330);
		rect(gx-69,gy-22,138,44,12,dark,edge);
		['move','scaling','rotate-cw'].forEach((name,i)=>chip(gx-44+44*i,gy,name,t<2.68?i===0:t>3.45&&t<5.41&&i===2,20));
		if(t>=3.68&&t<5.41){
			rect(gx+77,gy-17,61,34,9,rotated?'#4c3711':panel);
			label(Math.round(rotated?45:turn*44)+'°',gx+89,gy,18,rotated?gold:paper,690);
		}
		pointer(t,[[0,190,236],[.73,298,349],[2.01,508,256],[2.68,508,256],[3.39,596,256],
			[3.68,596,256],[4.79,640,256],[5.41,640,256],[5.94,768,423]],[.73,2.68,3.68,5.41]);
	};
	stages['snap-shapes']=(t,bg)=>{
		board(bg,false,t<3.61?'square':'map-pin');
		putGuide(true,748);
		putGuide(false,394);
		const n=ease(t,.85,2.31), x=lerp(337,748,n), y=lerp(197,394,n);
		if(n>0){
			rect(337,197,x-337,y-197,0,null,'#131412');
			c.save();c.lineWidth=4;c.strokeStyle='#ffe570';c.strokeRect(337,197,x-337,y-197);c.restore();
			if(n>.988&&t<2.99)alignHint(748,394);
		}
		if(t>3.05&&t<3.79) key('P',187,133);
		if(t>=4.06) {
			const p=ease(t,4.06,4.89);
			notePin(lerp(863,748,p),lerp(265,197,p),'A');
			if(p>.967&&t<5.39)alignHint(748,197);
		}
		pointer(t,[[0,184,316],[.85,337,197],[2.31,746,392],[2.99,746,392],[3.72,863,265],
			[4.06,863,265],[4.89,745,199],[5.39,745,199],[5.96,859,273]],[.85,2.99,4.06,5.39]);
	};
	stages['move-shapes'] = (t,bg)=>{
		board(bg,false,'mouse-pointer-2');
		putGuide(true,471);
		const first=ease(t,1.06,2.02), group=ease(t,3.84,5.03);
		const x=310+150*first+92*group, y=246+74*first-54*group;
		const ex=699+92*group, ey=374-54*group;
		const outline=(cx,cy,w,h,oval,selected)=>{
			c.save();
			c.beginPath();
			if(oval)c.ellipse(cx,cy,w/2,h/2,0,0,Math.PI*2);
			else c.rect(cx-w/2,cy-h/2,w,h);
			c.strokeStyle='#171b22aa';c.lineWidth=7;c.stroke();
			c.strokeStyle=oval?'#45e5ff':'#ffd75a';c.lineWidth=4;c.stroke();
			if(selected){
				c.strokeStyle='#282345';c.lineWidth=2;
				c.strokeRect(cx-w/2,cy-h/2,w,h);
				c.setLineDash([5,3]);c.strokeStyle=paper;c.lineWidth=1.5;
				c.strokeRect(cx-w/2,cy-h/2,w,h);
			}
			c.restore();
		};
		outline(x,y,162,110,false,t>=.63);
		outline(ex,ey,116,100,true,t>=3.03);
		if(t<.58)key('V',179,128);
		if(t>=2.56 && t<3.44)key('Shift',179,128);
		if(t>=5 && t<5.45)alignHint(471,null);
		pointer(t,[[0,179,211],[.63,310,246],[1.06,310,246],[2.02,460,320],
			[2.35,460,320],[3.03,699,374],[3.42,699,374],[3.84,712,362],
			[5.03,804,308],[5.45,804,308],[5.99,887,429]],[.63,1.06,2.35,3.03,3.84,5.45]);
	};
	stages['pen-tools'] = (t,bg)=>{
		frame(bg);
		const chosen=t>=2.56;
		palette(chosen?'move-up-right':t>.82?'pencil':'mouse-pointer-2');
		if(t>.82 && !chosen){
			strip(['pencil','highlighter','move-up-right','minus'],187,0,t>1.68?2:-1);
			if(t>1.68)hint('Arrow   A',139,247);
		}
		const k=ease(t,3.42,4.96),start=[297,399],end=[297+k*415,399-k*199];
		if(k>0) drawShapes(c,[{tool:'arrow',c:'#ffdc51',w:3,
			pts:[start,end].map(([x,y])=>[x/1024,y/576])}],1024,576);
		pointer(t,[[0,234,187],[.82,39,247],[1.21,39,247],[1.83,98,267],[2.56,98,267],
			[3.42,...start],[4.96,712,200],[5.28,712,200],[5.8,801,237]],[.82,2.56,3.42,4.96]);
	};
	stages['straight-pen'] = (t,bg)=>{
		frame(bg);palette('pencil');
		const n = ease(t,1.33,3.04), k = ease(t,3.04,4.82);
		const x=244+514*n-32*k, y=387-164*n+107*k;
		if(t<.79) key('B   Pen',110,105);
		if(t>=.79 && t<5.08) key('Ctrl  +  drag',110,105);
		if(t>1.28){
			line([[244,387],[x,y]],'#ffdb4c',10);
			if(t<4.92)ring(244,387,7,paper,'#ffdb4c',2);
		}
		if(t<4.92){
			ring(x,y,8,dark,'#ffdc5140',4);
			ring(x,y,8,paper,null,2);
			line([[x-4,y],[x+4,y]]);line([[x,y-4],[x,y+4]]);
		} else pointer(t,[[4.92,x,y],[5.74,857,433]],[4.95]);
	};
	stages['add-note']=(t,bg)=>{
		frame(bg,{active:t>=5.03?'message-square':undefined});
		palette(t>=1.22 && t<5.03?'message-square-plus':'mouse-pointer-2');
		if(t<1.22)hint('Add note   C',88,346);
		if(t>=1.22&&t<5.03){
			composer(typed('Try a warmer grade',t,1.78,3.87)+(t<3.97?'│':''));
		} else if(t>=5.03){
			pane('Notes','message-square');noteCard(175,'Try a warmer grade');
		}
		click(t,[[1.22,39,367],[1.79,268,431],[5.03,755,504]],[274,276]);
	};
	return stages;
}
