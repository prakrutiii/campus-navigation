/* ============================================================
   Campus Navigation System
   Graph + A* pathfinding over a set of campus landmarks
   ============================================================ */

class Graph {
    constructor() {
        this.nodes = [];
        this.edges = new Map();
    }

    addNode(node) {
        this.nodes.push(node);
        this.edges.set(node, []);
    }

    addEdge(node1, node2, distance = 1) {
        this.edges.get(node1).push({ node: node2, distance });
        this.edges.get(node2).push({ node: node1, distance });
    }

    getNeighbors(node) {
        return this.edges.get(node).map(edge => edge.node);
    }

    getDistance(node1, node2) {
        const edges = this.edges.get(node1);
        const edge = edges.find(e => e.node === node2);
        return edge ? edge.distance : Infinity;
    }
}

class AStar {
    constructor(graph) {
        this.graph = graph;
    }

    findPath(start, end) {
        const openSet = new Set([start]);
        const cameFrom = new Map();
        const gScore = new Map();
        const fScore = new Map();

        this.graph.nodes.forEach(node => {
            gScore.set(node, Infinity);
            fScore.set(node, Infinity);
        });

        gScore.set(start, 0);
        fScore.set(start, this.heuristic(start, end));

        while (openSet.size > 0) {
            const current = this.getLowestFScore(openSet, fScore);

            if (current === end) {
                return this.reconstructPath(cameFrom, current);
            }

            openSet.delete(current);

            const neighbors = this.graph.getNeighbors(current);
            for (const neighbor of neighbors) {
                const tentativeGScore = gScore.get(current) + this.graph.getDistance(current, neighbor);

                if (tentativeGScore < gScore.get(neighbor)) {
                    cameFrom.set(neighbor, current);
                    gScore.set(neighbor, tentativeGScore);
                    fScore.set(neighbor, tentativeGScore + this.heuristic(neighbor, end));
                    if (!openSet.has(neighbor)) {
                        openSet.add(neighbor);
                    }
                }
            }
        }

        return null;
    }

    heuristic(node, end) {
        return Math.abs(node.x - end.x) + Math.abs(node.y - end.y);
    }

    getLowestFScore(openSet, fScore) {
        let lowestNode = null;
        let lowestScore = Infinity;

        for (const node of openSet) {
            const score = fScore.get(node);
            if (score < lowestScore) {
                lowestScore = score;
                lowestNode = node;
            }
        }

        return lowestNode;
    }

    reconstructPath(cameFrom, current) {
        const path = [current];
        while (cameFrom.has(current)) {
            current = cameFrom.get(current);
            path.unshift(current);
        }
        return path;
    }
}

document.addEventListener('DOMContentLoaded', function() {
    // Define campus locations with detailed information
    const locations = {
        'MAIN GATE': {
            x: 300, y: 420,
            description: 'The primary entrance to the university campus with security checkpoints.',
            facilities: ['Security', 'Information Desk', 'Visitor Parking'],
            accessible: true,
        },
        'BUS PARKING': {
            x: 150, y: 380,
            description: 'Designated parking area for university buses and vehicles.',
            facilities: ['Bus Stand', 'Parking', 'Waiting Area'],
            accessible: true,
        },
        'NLB BUILDING': {
            x: 430, y: 320,
            description: 'New Library Building with extensive resources and study spaces.',
            facilities: ['Admission Department', 'Class Rooms', 'Computer Lab'],
            accessible: true,
        },
        'LIBRARY': {
            x: 110, y: 150,
            description: 'Main campus library with extensive book collection and reading areas.',
            facilities: ['Reading Rooms', 'Book Stacks', 'Research Help'],
            accessible: true,
        },
        'SOT': {
            x: 430, y: 220,
            description: 'School of Technology with engineering and computer science departments.',
            facilities: ['Labs', 'Workshops', 'Class Rooms'],
            accessible: true
        },
        'SOM/SOS': {
            x: 50, y: 150,
            description: 'School of Management/School of Sciences building.',
            facilities: ['Classrooms', 'Faculty Offices', 'Science Labs'],
            accessible: true
        },
        'ANGANVA': {
            x: 420, y: 150,
            description: 'Student activity center with recreational facilities.',
            facilities: ['Auditorium', 'Open Game Area', 'Seating Area'],
            accessible: true
        },
        'BOYS HOSTEL': {
            x: 330, y: 110,
            description: 'Residential accommodation for male students.',
            facilities: ['Dormitories', 'Dining Hall', 'Common Room'],
            accessible: true
        },
        'GIRLS HOSTEL': {
            x: 400, y: 70,
            description: 'Residential accommodation for female students.',
            facilities: ['Dormitories', 'Dining Hall', 'Common Room'],
            accessible: true
        },
        'GARDEN': {
            x: 120, y: 240,
            description: 'Landscaped garden area for relaxation and outdoor activities.',
            facilities: ['Seating', 'Walking Path'],
            accessible: true
        },
        'TEMPLE': {
            x: 100, y: 320,
            description: 'University temple for spiritual activities and meditation.',
            facilities: ['Prayer Hall', 'Meditation Room'],
            accessible: true
        },
        'BASKETBALL COURT': {
            x: 450, y: 110,
            description: 'Outdoor sports facility for basketball and other activities.',
            facilities: ['Basketball Court', 'Seating'],
            accessible: true
        },
        'CANTEEN': {
            x: 500, y: 250,
            description: 'Food court serving meals and snacks for students and staff.',
            facilities: ['Dining Area', 'Snack Counter', 'Vending Machines'],
            accessible: true
        }
    };

    // Create graph and add nodes
    const graph = new Graph();
    Object.keys(locations).forEach(location => {
        const node = { name: location, ...locations[location] };
        graph.addNode(node);
    });

    // Add edges with realistic distances (in meters)
    function addConnection(loc1, loc2, distance) {
        const node1 = graph.nodes.find(n => n.name === loc1);
        const node2 = graph.nodes.find(n => n.name === loc2);
        if (node1 && node2) {
            graph.addEdge(node1, node2, distance);
        }
    }

    // Add connections based on actual campus layout
    addConnection('MAIN GATE', 'BUS PARKING', 150);
    addConnection('BUS PARKING', 'TEMPLE', 100);
    addConnection('BUS PARKING', 'NLB BUILDING', 100);
    addConnection('NLB BUILDING', 'SOT', 100);
    addConnection('LIBRARY', 'SOM/SOS', 150);
    addConnection('SOT', 'ANGANVA', 100);
    addConnection('SOT', 'CANTEEN', 50);
    addConnection('ANGANVA', 'GIRLS HOSTEL', 100);
    addConnection('ANGANVA', 'BOYS HOSTEL', 100);
    addConnection('ANGANVA', 'BASKETBALL COURT', 100);
    addConnection('TEMPLE', 'GARDEN', 50);
    addConnection('SOM/SOS', 'GARDEN', 150);
    addConnection('MAIN GATE', 'NLB BUILDING', 100);
    addConnection('SOT', 'SOM/SOS', 400);
    addConnection('SOT', 'GARDEN', 300);

    // Initialize A* algorithm
    const aStar = new AStar(graph);

    // Get DOM elements
    const startSelect = document.getElementById('start');
    const endSelect = document.getElementById('end');
    const findPathBtn = document.getElementById('find-path');
    const resetBtn = document.getElementById('reset');
    const pathDetails = document.getElementById('path-details');
    const locationInfo = document.getElementById('location-info');
    const locationImage = document.getElementById('location-image');
    const facilitiesList = document.getElementById('facilities-list');
    const totalDistanceEl = document.getElementById('total-distance');
    const estimatedTimeEl = document.getElementById('estimated-time');
    const canvas = document.getElementById('campus-map');
    const ctx = canvas.getContext('2d');
    const quickButtons = document.querySelectorAll('.quick-btn');

    // Set canvas dimensions
    function resizeCanvas() {
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
        drawMap();
    }

    // Populate dropdowns
    function populateDropdowns() {
        const options = Object.keys(locations).map(loc =>
            `<option value="${loc}">${loc}</option>`
        ).join('');

        startSelect.innerHTML = `<option value="">Select starting point</option>${options}`;
        endSelect.innerHTML = `<option value="">Select destination</option>${options}`;
    }

    // Draw the campus map
    function drawMap(path = []) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw connections
        ctx.strokeStyle = '#ddd';
        ctx.lineWidth = 3;

        graph.nodes.forEach(node => {
            const neighbors = graph.getNeighbors(node);
            neighbors.forEach(neighbor => {
                ctx.beginPath();
                ctx.moveTo(node.x, node.y);
                ctx.lineTo(neighbor.x, neighbor.y);
                ctx.stroke();
            });
        });

        // Draw path if available
        if (path.length > 0) {
            ctx.strokeStyle = '#4361ee';
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(path[0].x, path[0].y);

            for (let i = 1; i < path.length; i++) {
                ctx.lineTo(path[i].x, path[i].y);
            }

            ctx.stroke();
        }

        // Draw nodes
        graph.nodes.forEach(node => {
            const isStart = path.length > 0 && node.name === path[0].name;
            const isEnd = path.length > 0 && node.name === path[path.length - 1].name;
            const isInPath = path.some(n => n.name === node.name);

            // Node circle
            if (isStart) {
                ctx.fillStyle = '#38b000';
            } else if (isEnd) {
                ctx.fillStyle = '#f72585';
            } else if (isInPath) {
                ctx.fillStyle = '#4361ee';
            } else {
                ctx.fillStyle = '#6c757d';
            }

            ctx.beginPath();
            ctx.arc(node.x, node.y, 12, 0, Math.PI * 2);
            ctx.fill();

            // Node glow effect
            if (isStart || isEnd) {
                ctx.shadowColor = ctx.fillStyle;
                ctx.shadowBlur = 15;
                ctx.beginPath();
                ctx.arc(node.x, node.y, 12, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowBlur = 0;
            }

            // Node label
            ctx.fillStyle = '#212529';
            ctx.font = 'bold 12px Poppins';
            ctx.textAlign = 'center';
            ctx.fillText(node.name, node.x, node.y - 20);
        });
    }

    // Show location details
    function showLocationDetails(node) {
        let html = `<h4>${node.name}</h4>`;
        html += `<p class="location-description">${node.description}</p>`;
        html += `<div class="location-feature">
            <svg class="accessibility-icon" viewBox="0 0 24 24" width="16" height="16">
                <path d="M12,2C13.1,2 14,2.9 14,4C14,5.1 13.1,6 12,6C10.9,6 10,5.1 10,4C10,2.9 10.9,2 12,2M15.5,8H16.5C17.3,8 18,8.7 18,9.5V14.5C18,15.3 17.3,16 16.5,16H15.5C14.7,16 14,15.3 14,14.5V9.5C14,8.7 14.7,8 15.5,8M7.5,8H8.5C9.3,8 10,8.7 10,9.5V14.5C10,15.3 9.3,16 8.5,16H7.5C6.7,16 6,15.3 6,14.5V9.5C6,8.7 6.7,8 7.5,8M19,17V19H5V17H19Z" />
            </svg>
            <span style="font-size: 14px;">${node.accessible ? 'Fully Accessible' : 'Limited Accessibility'}</span>
        </div>`;

        locationInfo.innerHTML = html;

        // Show facilities
        let facilitiesHTML = '';
        if (node.facilities && node.facilities.length > 0) {
            node.facilities.forEach(facility => {
                facilitiesHTML += `<div class="facility-tag">
                    <i class="fas fa-check-circle"></i> ${facility}
                </div>`;
            });
        } else {
            facilitiesHTML = '<p>No facility information available</p>';
        }
        facilitiesList.innerHTML = facilitiesHTML;

        // Show image if available (drop back to hidden state if it fails to load)
        if (node.photo) {
            locationImage.onerror = () => { locationImage.style.display = 'none'; };
            locationImage.src = `images/${node.photo}`;
            locationImage.style.display = 'block';
        } else {
            locationImage.style.display = 'none';
        }
    }

    // Handle map clicks
    function handleMapClick(event) {
        const rect = canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const clickedNode = graph.nodes.find(node => {
            const dx = node.x - x;
            const dy = node.y - y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            return distance < 20;
        });

        if (clickedNode) {
            showLocationDetails(clickedNode);
        }
    }

    // Find and display path
    function findAndDisplayPath() {
        const startName = startSelect.value;
        const endName = endSelect.value;

        if (!startName || !endName) {
            alert('Please select both start and end points');
            return;
        }

        if (startName === endName) {
            alert('Start and end points cannot be the same');
            return;
        }

        const startNode = graph.nodes.find(n => n.name === startName);
        const endNode = graph.nodes.find(n => n.name === endName);

        const path = aStar.findPath(startNode, endNode);

        if (path) {
            drawMap(path);

            let pathHTML = '<div class="path-steps">';

            path.forEach((node, index) => {
                const isStart = index === 0;
                const isEnd = index === path.length - 1;
                const stepClass = isStart ? 'start' : isEnd ? 'end' : '';

                pathHTML += `<div class="path-step ${stepClass}" data-location="${node.name}" data-step="${index + 1}">
                    ${node.name}
                </div>`;
            });

            // Calculate total distance
            let totalDistance = 0;
            for (let i = 0; i < path.length - 1; i++) {
                totalDistance += graph.getDistance(path[i], path[i + 1]);
            }

            // Calculate estimated time (assuming ~80m/min walking speed)
            const estimatedTime = Math.round(totalDistance / 80);

            totalDistanceEl.textContent = totalDistance;
            estimatedTimeEl.textContent = estimatedTime;

            pathHTML += '</div>';
            pathDetails.innerHTML = pathHTML;

            // Add click handlers to path steps
            document.querySelectorAll('.path-step').forEach(step => {
                step.addEventListener('click', () => {
                    const locationName = step.dataset.location;
                    const node = graph.nodes.find(n => n.name === locationName);
                    if (node) showLocationDetails(node);
                });
            });
        } else {
            pathDetails.innerHTML = `<div class="empty-state">
                <i class="fas fa-exclamation-triangle"></i>
                <p>No path found between ${startName} and ${endName}</p>
            </div>`;
            drawMap();
            totalDistanceEl.textContent = '--';
            estimatedTimeEl.textContent = '--';
        }
    }

    // Reset the application
    function reset() {
        startSelect.value = '';
        endSelect.value = '';
        pathDetails.innerHTML = `<div class="empty-state">
            <i class="fas fa-route"></i>
            <p>Select start and destination points to find the shortest path</p>
        </div>`;
        locationInfo.innerHTML = `<div class="empty-state">
            <i class="fas fa-hand-pointer"></i>
            <p>Click on any location on the map to see details</p>
        </div>`;
        locationImage.style.display = 'none';
        facilitiesList.innerHTML = '';
        totalDistanceEl.textContent = '--';
        estimatedTimeEl.textContent = '--';
        drawMap();
    }

    // Initialize the application
    function init() {
        populateDropdowns();
        resizeCanvas();
        drawMap();

        // Add event listeners
        findPathBtn.addEventListener('click', findAndDisplayPath);
        resetBtn.addEventListener('click', reset);
        canvas.addEventListener('click', handleMapClick);
        window.addEventListener('resize', resizeCanvas);

        // Quick buttons: fill whichever dropdown (start/end) is still empty
        quickButtons.forEach(button => {
            button.addEventListener('click', () => {
                const location = button.dataset.location;
                const select = startSelect.value ? endSelect : startSelect;
                select.value = location;
            });
        });
    }

    init();
});
