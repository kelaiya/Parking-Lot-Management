// class Vehicle {
//     constructor(plateNumber, type){
//         this.plateNumber = plateNumber;
//         this.type = type;
//     }
// }

// class ParkingSpot {
//     constructor(id, type){
//         this.id = id;
//         this.type = type;
//         this.isOccupied = false;
//         this.currentVehicle = null;
//         this.entryTime = null;
//     }
// }

// class Ticket {
//     constructor(id, plateNumber, spotId, entryTime){
//         this.id = id;
//         this.plateNumber = plateNumber;
//         this.spotId = spotId;
//         this.entryTime = entryTime;
//         this.exitTime = null;
//         this.fee = 0;
//     }
// }

// class ParkingLot {
//     constructor(){
//         this.spots = new Map();
//         this.vehicles = new Map();
//         this.tickets = new Map();
//         this.activeTickets = new Map();
//         this.ticketCounter = 0;
//     }

//     findSpot(vehicleType){
//         const priority = {bike: ["small", "medium", "large"], car: ["medium", "large"], truck: ["large"]};
//         for(const type of priority[vehicleType]){
//             for(const spot of this.spots.values()){
//                 if(!spot.isOccupied && spot.type == type) return spot;
//             }
//         }
//         return null;
//     }

//     parkVehicle(timestamp, plateNumber, type){
//         if(this.activeTickets.has(plateNumber)) return "Vehicle already parked";
//         const vehicle = new Vehicle(plateNumber, type);
//         console.log(this.spots)
//         console.log(vehicle, "111")
//         this.vehicles.set(plateNumber, vehicle);
//         const spot = this.findSpot(type);
//         console.log(spot, "2222")
//         if(!spot) return "No spots available";
//         this.ticketCounter++;
//         const ticketId = `T${this.ticketCounter}`;
//         const ticket = new Ticket(ticketId, plateNumber, spot.id, Number(timestamp));
//         this.tickets.set(ticketId, ticket);
//         this.activeTickets.set(plateNumber, ticketId);
//         spot.isOccupied = true;
//         spot.currentVehicle = plateNumber;
//         spot.entryTime = Number(timestamp);
//         return ticketId;
//     }

//     calculateFee(type, duration){
//         const rates = {bike: 1, car: 2, truck: 3};
//         return Math.ceil(duration) * rates[type];
//     }

//     exitVehicle(timestamp, plateNumber){
//         if(!this.activeTickets.has(plateNumber)) return "Vehicle not registered";
//         const ticketId = this.activeTickets.get(plateNumber);
//         const ticket = this.tickets.get(ticketId);
//         const spot = this.spots.get(ticket.spotId);
//         const vehicle = this.vehicles.get(plateNumber);
//         const entry = ticket.entryTime;
//         const exit = Number(timestamp);
//         const duration = exit - entry;
//         const fee = this.calculateFee(vehicle.type, duration);
//         ticket.exitTime = exit;
//         ticket.fee = fee;
//         spot.isOccupied = false;
//         spot.entryTime = null;
//         spot.currentVehicle = null;
//         this.activeTickets.delete(plateNumber);
//         return `${plateNumber}: ${fee}`;
//     }

//     addSpot(id, type){
//         if(this.spots.has(id)) return "Spot already present";
//         this.spots.set(id, new ParkingSpot(id, type));
//         return "Added spot";
//     }

//     checkAvailability(type){
//         let count = 0;
//         for(const spot of this.spots.values()){
//             if(!spot.isOccupied && spot.type == type) count++
//         }
//         return String(count);
//     }
// }

// function solution(query){
//     const parking = new ParkingLot();
//     const results = [];
//     for(const query of queries){
//         const op = query[0];
//         switch(op){
//             case "ADD_SPOT":
//                 results.push(parking.addSpot(query[1], query[2]));
//                 break;
//             case "PARK":
//                 results.push(parking.parkVehicle(query[1], query[2], query[3]));
//                 break;
//             case "EXIT":
//                 results.push(parking.exitVehicle(query[1], query[2]));
//                 break;
//             case "CHECK_AVAILABILITY":
//                 results.push(parking.checkAvailability(query[1]));
//                 break;
//             default:
//                 results.push("");
//         }
//     }
//     return results;
// }



// -------------------- VEHICLE --------------------
class Vehicle {
    constructor(plate, type) {
        this.plate = plate;
        this.type = type; // bike | car | truck
    }
}

// -------------------- PARKING SPOT --------------------
class ParkingSpot {
    constructor(id, type) {
        this.id = id;
        this.type = type; // small | medium | large
        this.isOccupied = false;
        this.currentVehicle = null;
        this.entryTime = null;
    }
}

// -------------------- TICKET --------------------
class Ticket {
    constructor(id, plate, spotId, entryTime) {
        this.id = id;
        this.plate = plate;
        this.spotId = spotId;
        this.entryTime = entryTime;
        this.exitTime = null;
        this.fee = 0;
    }
}

// -------------------- PRICING --------------------
class PricingService {
    constructor() {
        this.rates = {
            bike: 1,
            car: 2,
            truck: 3
        };
    }

    calculate(type, duration) {
        return Math.ceil(duration) * this.rates[type];
    }
}

// -------------------- PARKING LOT --------------------
class ParkingLot {
    constructor() {
        this.spots = new Map();                 // spotId → ParkingSpot
        this.vehicles = new Map();              // plate → Vehicle
        this.tickets = new Map();               // ticketId → Ticket
        this.activeTickets = new Map();         // plate → ticketId

        this.available = {
            small: new Set(),
            medium: new Set(),
            large: new Set()
        };

        this.waitlist = []; // [{plate, type, timestamp}]
        this.ticketCounter = 0;

        this.pricing = new PricingService();
    }

    // -------------------- ADD SPOT --------------------
    addSpot(id, type) {
        if (this.spots.has(id)) return "false";

        const spot = new ParkingSpot(id, type);
        this.spots.set(id, spot);
        this.available[type].add(id);

        return "true";
    }

    // -------------------- FIND BEST SPOT --------------------
    findSpot(type) {
        const priority = {
            bike: ["small", "medium", "large"],
            car: ["medium", "large"],
            truck: ["large"]
        };

        for (const t of priority[type]) {
            const set = this.available[t];
            if (set.size > 0) {
                const spotId = set.values().next().value;
                return this.spots.get(spotId);
            }
        }
        return null;
    }

    // -------------------- PARK VEHICLE --------------------
    park(timestamp, plate, type) {
        try {
            if (this.activeTickets.has(plate)) return "false";

            const spot = this.findSpot(type);

            if (!spot) {
                this.waitlist.push({ plate, type, timestamp });
                return "waitlisted";
            }

            const vehicle = new Vehicle(plate, type);
            this.vehicles.set(plate, vehicle);

            this.ticketCounter++;
            const ticketId = `T${this.ticketCounter}`;

            const ticket = new Ticket(ticketId, plate, spot.id, Number(timestamp));
            this.tickets.set(ticketId, ticket);
            this.activeTickets.set(plate, ticketId);

            // occupy
            spot.isOccupied = true;
            spot.currentVehicle = plate;
            spot.entryTime = Number(timestamp);
            this.available[spot.type].delete(spot.id);

            return ticketId;

        } catch {
            return "false";
        }
    }

    // -------------------- EXIT VEHICLE --------------------
    exit(timestamp, plate) {
        try {
            if (!this.activeTickets.has(plate)) return "false";

            const ticketId = this.activeTickets.get(plate);
            const ticket = this.tickets.get(ticketId);

            const spot = this.spots.get(ticket.spotId);
            const vehicle = this.vehicles.get(plate);

            const duration = Number(timestamp) - ticket.entryTime;
            const fee = this.pricing.calculate(vehicle.type, duration);

            ticket.exitTime = Number(timestamp);
            ticket.fee = fee;

            // free spot
            spot.isOccupied = false;
            spot.currentVehicle = null;
            spot.entryTime = null;
            this.available[spot.type].add(spot.id);

            this.activeTickets.delete(plate);

            // try waitlist
            this.processWaitlist(timestamp);

            return `${plate}: ${fee}`;

        } catch {
            return "false";
        }
    }

    // -------------------- PROCESS WAITLIST --------------------
    processWaitlist(timestamp) {
        const remaining = [];

        for (const req of this.waitlist) {
            const spot = this.findSpot(req.type);

            if (!spot) {
                remaining.push(req);
                continue;
            }

            this.park(timestamp, req.plate, req.type);
        }

        this.waitlist = remaining;
    }

    // -------------------- CHECK AVAILABILITY --------------------
    checkAvailability(type) {
        return String(this.available[type].size);
    }
}

function solution(queries) {
    const lot = new ParkingLot();
    const result = [];

    for (const q of queries) {
        const op = q[0];

        switch (op) {
            case "ADD_SPOT":
                result.push(lot.addSpot(q[1], q[2]));
                break;

            case "PARK":
                result.push(lot.park(q[1], q[2], q[3]));
                break;

            case "EXIT":
                result.push(lot.exit(q[1], q[2]));
                break;

            case "CHECK_AVAILABILITY":
                result.push(lot.checkAvailability(q[1]));
                break;

            default:
                result.push("");
        }
    }

    return result;
}

const queries = [
  ["ADD_SPOT", "S1", "small"],
  ["ADD_SPOT", "S2", "medium"],
  ["ADD_SPOT", "S3", "large"],
  ["PARK", "1", "KA01", "bike"],
  ["PARK", "2", "KA02", "car"],
  ["PARK", "3", "KA03", "truck"],
  ["PARK", "4", "KA04", "car"], // ❌ no space
  ["EXIT", "5", "KA02"],
  ["PARK", "6", "KA04", "car"], // now should work
  ["CHECK_AVAILABILITY", "medium"]
];
console.log(solution(queries))