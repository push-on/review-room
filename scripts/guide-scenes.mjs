// Silent, reproducible lessons. All names, notes and paths below are fictional.
export const guideIcons = 'move scaling rotate-cw grip-horizontal ratio zoom-in grid-3x3 contrast ruler hand panel-left panel-top pin pin-off circle-question-mark search layout-grid list image audio-lines gallery-horizontal trash-2 trash archive-restore hard-drive shield-check settings play pause volume-2 minus plus repeat maximize captions file-text download languages mic check-check send reply paperclip list-filter circle-x circle-check x arrow-left arrow-right square-split-horizontal columns-2 eye-off panels-top-left file-plus-2 chevrons-left-right keyboard text-cursor circle-pause refresh-cw save sliders-horizontal highlighter clapperboard rectangle-horizontal clock-3 circle-arrow-left file-image file-audio file-video audio-waveform panels-left-bottom pencil-ruler'.split(' ');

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
	const tools = ['mouse-pointer-2','map-pin','type','pencil','square','eraser','message-square-plus','ratio','ellipsis','undo-2','eye'];
	function palette(active, x = 14, y = 78, horizontal = false) {
		const length = tools.length * 40 + 36;
		rect(x, y, horizontal ? length : 50, horizontal ? 50 : length, 15, '#18191efc', '#ffffff39');
		icon('grip-horizontal', x + (horizontal ? 16 : 25), y + (horizontal ? 25 : 15), 18);
		tools.forEach((member, i) => {
			const tool = member === 'pencil' && active === 'move-up-right' ? active : member;
			const tx = x + (horizontal ? 49 + i * 40 : 25), ty = y + (horizontal ? 25 : 49 + i * 40);
			if (tool === active) rect(tx - 19, ty - 18, 38, 36, 9, tint);
			icon(tool, tx, ty, 22, tool === active ? cyan : muted);
			if ([3,4,5,7].includes(i)) line([[tx + 12, ty + 15], [tx + 15, ty + 12]], muted, 2);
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
		if (t >= .87 && t < 2.65) {
			c.save();
			c.setLineDash([7,5]); c.lineWidth=2;
			for (const m of [.05,.1]) {
				const x=1024*m, y=62+514*m;
				rect(x,y,1024-2*x,514*(1-2*m),0,null,paper);
				key(m === .05 ? '5%' : '10%', 1024-x-80,y+6);
			}
			c.restore();
		} else if (t >= 3.08) {
			for (const f of t < 4.55 ? [1/3,2/3] : [.5]) {
				line([[f*1024,62],[f*1024,576]],'#ffffffde',1.6);
				line([[0,62+f*514],[1024,62+f*514]],'#ffffffde',1.6);
			}
			key('Shift  +  G', 438, 457);
		}
		palette(t >= .87 && (t < 2.65 || t >= 3.08) ? 'ratio' : 'mouse-pointer-2');
		click(t, [[.87,39,407],[2.65,39,407]], [238,304]);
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
		label('Projects    /    Shoreline',103,36,20);
		rect(553,15,369,43,11,well,edge);
		icon('search',578,37,19);
		label(opts.search || 'Search assets',600,37,18,opts.search?paper:muted);
		icon('settings',975,37,23);
		rect(70,71,954,1,0,edge);
		label(opts.heading || 'Shoreline',110,124,32,paper,720);
		if (opts.bulk) {
			label(opts.bulk + ' selected',675,127,18,cyan);
			chip(854,126,'trash-2',true); icon('trash',926,126,24,rose);
		}
		button(111,167,163,opts.filter || 'All media',false,opts.filter ? 'film':'layout-grid');
		button(286,167,149,'All statuses');
		chip(904,189,'layout-grid',!opts.list);
		chip(953,189,'list',opts.list);
	}
	function cards(bg, opts={}) {
		const names = ['Coastline','Blue hour','Headland'];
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
			if (!opts.list) {
				rect(x+13,y+14,74,34,9,'#090b12cc');
				icon(icons[i],x+32,y+31,18,i===0?rose:cyan);
				label('v'+(i===0?2:1),x+49,y+31,16);
			}
			label(names[i],left,top,21,paper,670);
			label(i===1?'Approved':'Needs review',left,top+29,16,muted);
			icon('ellipsis',x+w-26,top,22);
			if (selected || (opts.star && !i)) {
				ring(x+w-31,y+32,17,tint,tint);
				icon(selected?'check':'star',x+w-31,y+32,21,cyan);
			}
		}
	}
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
			row(282,379,264,'trash-2','Move to Trash');
		}
		click(t,[[.82,360,427],[2.16,380,326],[4.22,38,260]],[478,305]);
	};
	stages.bulk=(t,bg)=>{
		const a=ease(t,.66,2.28), selected=t>2.72?3:t>=1.78?2:0;
		library(bg,{active:'folder',bulk:selected});
		cards(bg,{selected});
		if(t>=.66&&t<2.37) rect(93,224,634*a,271*a,4,'#28d9f626',cyan);
		if(t>=2.6&&t<3.66) key('Ctrl  +  A',403,506);
		if(t>=3.74&&t<4.82)hint('Move to Trash',687,163);
		if(t>=4.84)hint('Delete permanently',732,163);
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
		if(t<1.06) {library(bg);cards(bg,{count:2});}
		else {
			preferences(bg,3);
			label('Trash',359,116,29,paper,700);
			if(t<4.34) {
				rect(357,184,528,98,13,well,edge);
				image(bg,418,196,112,73,9);
				rect(374,220,26,26,6,t>2.35?tint:null,t>2.35?cyan:muted);
				if(t>2.35)icon('check',387,233,20,cyan);
				label('Coastline',551,218,22);
				label('Video   ·   v2',551,250,18,muted);
				button(735,314,150,'Restore',t>2.35);
			} else {
				icon('circle-check',603,258,50,cyan);
				label('Restored',555,321,23);
			}
		}
		click(t,[[1.06,34,480],[2.35,384,234],[4.34,800,339]],[237,362]);
	};
	stages.storage=(t,bg)=>{
		preferences(bg,t<4.17?1:2);
		if (t<4.17) {
			label('Import and storage limits',356,119,26,paper,700);
			['Managed copy','Link in place'].forEach((s,i) => {
				const on = i === Number(t>1.03);
				rect(359+260*i,169,245,63,13,on?tint:well,on?cyan:edge);
				icon(i?'link-2':'copy',391+260*i,201,22,on?cyan:muted);
				label(s,415+260*i,201,21);
			});
			label('Library limit',360,302,21);
			rect(708,277,155,52,12,well,t>1.83?cyan:edge);
			label(t>1.83?typed('50',t,1.87,2.3)+' GB':'0 GB',732,303,20);
			button(697,388,165,'Save limits',true);
			if(t>3.15)icon('check',652,412,25,cyan);
		} else {
			label('Cleanup',359,119,28,paper,690);
			label('Older than',362,212,20);button(708,188,147,'30 days');
			label('Preview cleanup',360,324,21);
			icon('eye',830,324,26,cyan);
		}
		click(t,[[1.03,719,204],[1.83,756,304],[3.15,775,412],[4.17,236,284]],[450,278]);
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
	function toggle(x, y, on) {
		rect(x-17, y-10, 34, 20, 10, on ? cyan : '#565965');
		ring(x+(on ? 7 : -7), y, 7, null, on ? '#103338' : paper);
	}
	function slider(x, y, n) {
		rect(x, y-2, 138, 5, 3, '#494c55');
		rect(x, y-2, 138*n, 5, 3, cyan);
		ring(x+138*n, y, 6, null, paper);
	}
	function guidePanel({preset, rulers, third, bottom=10}) {
		const custom = preset==='custom', instagram = preset==='instagram';
		windowBox(75,96,285,custom ? 443 : 366);
		icon('ratio',99,126,19,paper);
		label('Safe margins',120,126,17,paper,660);
		toggle(327,126,!!preset);
		rect(87,149,261,33,9,dark);
		if (custom) rect(279,151,67,29,7,tint);
		[['Both',98],['5% action',149],['10% title',222],['Custom',287]].forEach(([s,x],i)=>
			label(s,x,166,13,custom&&i===3 ? cyan : muted));
		if (instagram) rect(87,190,261,35,8,tint);
		icon('smartphone',103,208,18,instagram ? cyan : muted);
		label('Instagram Reels & Stories',119,208,14,instagram ? cyan : paper);
		label('9:16',306,208,14,muted);
		if (instagram) label('14% top  ·  6% sides  ·  35% bottom',98,248,14,muted);
		else {
			icon('crop',100,248,17,muted);
			label('Crop preview',120,248,15);
			rect(245,232,100,31,7,well,edge);
			label('Original',257,248,14,muted);
			icon('chevron-down',330,248,15);
		}
		if (custom) {
			label('Custom margins',94,285,15,muted);
			icon('unlink-2',297,285,17,muted);icon('rotate-cw',332,285,17,muted);
			['Top','Right','Bottom','Left'].forEach((s,i)=>{
				const y=316+i*29,n=i===2?bottom:10;
				label(s,94,y,14,muted);
				slider(157,y,n/49);
				label(n+'%',308,y,14,i===2 ? cyan : muted);
			});
			slider(157,438,.35);label('Shade',94,438,14,muted);label('28%',308,438,14,muted);
		} else {
			slider(157,287,.35);label('Shade',94,287,14,muted);label('28%',308,287,14,muted);
		}
		const y=custom?493:334;
		line([[91,y-25],[344,y-25]],edge,1);
		icon('ruler',101,y,18,paper);label('Rulers',120,y,16,paper,650);
		rect(205,y-15,87,30,7,well,edge);
		label('Pixels',217,y,14,muted);icon('chevron-down',276,y,14);
		toggle(327,y,!!rulers);
		if(!custom){
			['grid-3x3','grid-2x2','contrast','circle-slash'].forEach((n,i)=>chip(118+66*i,381,n,!!third&&i===0,19));
			icon('drafting-compass',104,427,19,paper);
			label('Measure or sample colour',124,427,15);
			label('Alt',321,427,14,muted);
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
		const open=t>=.71&&t<3.06, on=t>=1.95;
		const w=514*9/16, x=(1024-w)/2;
		if (on) {
			const {b,d,e}=insetPreview({x,y:62,w,h:514}, [.14,.06,.35,.06]);
			rect(x,62,w,514,0,null,'#ffffffdf');
			const y=lerp(473,332,ease(t,3.16,4.64));
			c.save();
			c.shadowColor='#061121';c.shadowBlur=7;
			label('Low tide',436,y,39,paper,760);
			c.restore();
			if(t>=3.06){
				rect(427,y-32,170,64,5,null,t<4.5?rose:cyan);
				chip(515,y-61,'move',true,20);
				[[b,'14%'],[e,'35%'],[239,'6%']].forEach(([v,s],i)=>{
					const y=i===0?v-9:i===1?v+10:v;
					const l=i===2?d+1:587;
					line([[l,y],[695,y]],'#fff9',1.5);
					hint(s,699,y-20);
				});
				hint('9:16',257,85);
			}
		}
		palette(on?'ratio':'mouse-pointer-2');
		if(open)guidePanel({preset:on?'instagram':''});
		pointer(t,[[0,206,339],[.71,53,420],[1.04,53,420],[1.95,185,207],[2.43,185,207],
			[3.06,515,412],[3.16,515,412],[4.64,515,271],[5.1,515,271],[5.77,727,327]],[.71,1.95,3.16,4.64]);
	};
	stages['custom-margins']=(t,bg)=>{
		frame(bg);
		const open=t>=.66&&t<4.87, on=t>=1.6;
		const f=ease(t,2.51,4.04), bottom=Math.round(10+21*f);
		if (on) {
			const {e}=insetPreview({x:0,y:62,w:1024,h:514},[.1,.1,bottom/100,.1]);
			hint(bottom+'%',752,e+5);
		}
		palette(on?'ratio':'mouse-pointer-2');
		if(open)guidePanel({preset:on?'custom':'',bottom});
		pointer(t,[[0,181,301],[.66,53,420],[.95,53,420],[1.6,308,164],[1.84,308,164],
			[2.51,185,374],[4.04,244,374],[4.32,244,374],[4.87,487,332],[5.69,645,409]],[.66,1.6,2.51,4.04,4.87]);
	};
	stages.rulers=(t,bg)=>{
		frame(bg);
		const open=t>=.73&&t<3.9, on=t>=1.85, third=t>=3.04;
		if(on) {
			rect(0,62,1024,29,0,'#080a0ded');
			rect(0,91,29,485,0,'#080a0ded');
			for(let i=0;i<50;i++){
				const x=20.48*i,y=62+20.56*i, big=i%5===0;
				line([[x,91],[x,big?81:85]],'#ffffffdb',1.3);
				if(i>1&&y<576)line([[29,y],[big?19:23,y]],'#ffffffdb',1.3);
				if(i && big){
					label(String(i*20),x+6,76,13);
					if(y<576){
						c.save();c.translate(13,y-5);c.rotate(-Math.PI/2);label(String(i*20),0,0,13);c.restore();
					}
				}
			}
			label('px',6,76,14,cyan);
		}
		if (third) for(const n of [1/3,2/3]){
			line([[1024*n,91],[1024*n,576]],'#ffffffd9',1.5);
			line([[29,62+514*n],[1024,62+514*n]],'#ffffffd9',1.5);
		}
		if (t<3.9)palette(on?'ratio':'mouse-pointer-2');
		if(open)guidePanel({rulers:on,third});
		click(t,[[.73,53,420],[1.85,325,334],[3.04,118,381],[3.9,534,273]],[241,174]);
	};
	stages['pen-tools'] = (t,bg)=>{
		frame(bg);
		const chosen=t>=2.56;
		palette(chosen?'move-up-right':'pencil');
		if(t>.82 && !chosen){
			windowBox(76,149,254,236);
			label('PEN TOOLS',96,178,15,muted,670);
			for(const [i,[name,title,letter]] of [
				['pencil','Pen','B'], ['highlighter','Highlighter','U'],
				['move-up-right','Arrow','A'], ['minus','Line','N']
			].entries()){
				const y=218+i*45;
				row(76,y,254,name,title,i===2 && t>1.78);
				label(letter,295,y,17,muted);
			}
			icon('check',262,218,18,cyan);
		}
		const k=ease(t,3.42,4.96),start=[297,399],end=[297+k*415,399-k*199];
		if(k>0) drawShapes(c,[{tool:'arrow',c:'#ffdc51',w:3,
			pts:[start,end].map(([x,y])=>[x/1024,y/576])}],1024,576);
		pointer(t,[[0,234,187],[.82,52,260],[1.21,52,260],[1.98,234,307],[2.56,234,307],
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
